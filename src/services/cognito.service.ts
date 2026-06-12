import {
  CognitoIdentityProviderClient,
  SignUpCommand,
  ConfirmSignUpCommand,
  InitiateAuthCommand,
  ForgotPasswordCommand,
  ConfirmForgotPasswordCommand,
  GlobalSignOutCommand,
  AuthFlowType,
  NotAuthorizedException,
  UsernameExistsException,
  CodeMismatchException,
  ExpiredCodeException,
  UserNotConfirmedException,
  InvalidPasswordException,
} from '@aws-sdk/client-cognito-identity-provider';
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from 'jose';
import { getCognitoIssuer, getCognitoJwksUrl, getServerEnv, requireServerEnv } from '@/lib/env';
import type { AuthTokens, AuthUser } from '@/types/entities';

export class CognitoAuthError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode = 400,
  ) {
    super(message);
    this.name = 'CognitoAuthError';
  }
}

let cognitoClient: CognitoIdentityProviderClient | null = null;
let jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

function getClient(): CognitoIdentityProviderClient {
  if (cognitoClient) return cognitoClient;

  const env = requireServerEnv();
  cognitoClient = new CognitoIdentityProviderClient({
    region: env.AWS_REGION,
    ...(env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY
      ? {
          credentials: {
            accessKeyId: env.AWS_ACCESS_KEY_ID,
            secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
          },
        }
      : {}),
  });

  return cognitoClient;
}

function getJwks() {
  if (!jwks) {
    jwks = createRemoteJWKSet(new URL(getCognitoJwksUrl()));
  }
  return jwks;
}

function mapCognitoError(error: unknown): never {
  if (error instanceof UsernameExistsException) {
    throw new CognitoAuthError('Email já cadastrado', 'CONFLICT', 409);
  }
  if (error instanceof NotAuthorizedException) {
    throw new CognitoAuthError('Credenciais inválidas', 'UNAUTHORIZED', 401);
  }
  if (error instanceof UserNotConfirmedException) {
    throw new CognitoAuthError('Email não confirmado', 'FORBIDDEN', 403);
  }
  if (error instanceof CodeMismatchException) {
    throw new CognitoAuthError('Código inválido', 'VALIDATION_ERROR', 400);
  }
  if (error instanceof ExpiredCodeException) {
    throw new CognitoAuthError('Código expirado', 'VALIDATION_ERROR', 400);
  }
  if (error instanceof InvalidPasswordException) {
    throw new CognitoAuthError('Senha não atende aos requisitos', 'VALIDATION_ERROR', 400);
  }

  if (error instanceof Error) {
    throw new CognitoAuthError(error.message, 'INTERNAL_ERROR', 500);
  }

  throw new CognitoAuthError('Erro de autenticação', 'INTERNAL_ERROR', 500);
}

function parseAuthResult(result: {
  AccessToken?: string;
  IdToken?: string;
  RefreshToken?: string;
  ExpiresIn?: number;
}): AuthTokens {
  if (!result.AccessToken || !result.IdToken || !result.RefreshToken) {
    throw new CognitoAuthError('Resposta de autenticação incompleta', 'INTERNAL_ERROR', 500);
  }

  return {
    accessToken: result.AccessToken,
    idToken: result.IdToken,
    refreshToken: result.RefreshToken,
    expiresIn: result.ExpiresIn ?? 3600,
  };
}

function decodeIdTokenPayload(idToken: string): AuthUser {
  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new CognitoAuthError('Token inválido', 'UNAUTHORIZED', 401);
  }

  const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf-8')) as {
    sub: string;
    email: string;
    name?: string;
    'custom:userId'?: string;
  };

  return {
    userId: payload['custom:userId'] ?? payload.sub,
    email: payload.email,
    name: payload.name ?? payload.email.split('@')[0],
    cognitoSub: payload.sub,
  };
}

export async function registerUser(input: {
  email: string;
  password: string;
  name: string;
  userId: string;
}): Promise<{ userId: string; confirmationRequired: boolean }> {
  const env = requireServerEnv();

  try {
    await getClient().send(
      new SignUpCommand({
        ClientId: env.COGNITO_CLIENT_ID,
        Username: input.email,
        Password: input.password,
        UserAttributes: [
          { Name: 'email', Value: input.email },
          { Name: 'name', Value: input.name },
          { Name: 'custom:userId', Value: input.userId },
        ],
      }),
    );

    return { userId: input.userId, confirmationRequired: true };
  } catch (error) {
    mapCognitoError(error);
  }
}

export async function confirmRegistration(input: {
  email: string;
  confirmationCode: string;
}): Promise<void> {
  const env = requireServerEnv();

  try {
    await getClient().send(
      new ConfirmSignUpCommand({
        ClientId: env.COGNITO_CLIENT_ID,
        Username: input.email,
        ConfirmationCode: input.confirmationCode,
      }),
    );
  } catch (error) {
    mapCognitoError(error);
  }
}

export async function loginUser(input: {
  email: string;
  password: string;
}): Promise<{ tokens: AuthTokens; user: AuthUser }> {
  const env = requireServerEnv();

  try {
    const response = await getClient().send(
      new InitiateAuthCommand({
        ClientId: env.COGNITO_CLIENT_ID,
        AuthFlow: AuthFlowType.USER_PASSWORD_AUTH,
        AuthParameters: {
          USERNAME: input.email,
          PASSWORD: input.password,
        },
      }),
    );

    const tokens = parseAuthResult(response.AuthenticationResult ?? {});
    const user = decodeIdTokenPayload(tokens.idToken);

    return { tokens, user };
  } catch (error) {
    mapCognitoError(error);
  }
}

export async function refreshAuthTokens(refreshToken: string): Promise<AuthTokens> {
  const env = requireServerEnv();

  try {
    const response = await getClient().send(
      new InitiateAuthCommand({
        ClientId: env.COGNITO_CLIENT_ID,
        AuthFlow: AuthFlowType.REFRESH_TOKEN_AUTH,
        AuthParameters: {
          REFRESH_TOKEN: refreshToken,
        },
      }),
    );

    return parseAuthResult(response.AuthenticationResult ?? {});
  } catch (error) {
    mapCognitoError(error);
  }
}

export async function forgotPassword(email: string): Promise<void> {
  const env = requireServerEnv();

  try {
    await getClient().send(
      new ForgotPasswordCommand({
        ClientId: env.COGNITO_CLIENT_ID,
        Username: email,
      }),
    );
  } catch (error) {
    mapCognitoError(error);
  }
}

export async function resetPassword(input: {
  email: string;
  confirmationCode: string;
  newPassword: string;
}): Promise<void> {
  const env = requireServerEnv();

  try {
    await getClient().send(
      new ConfirmForgotPasswordCommand({
        ClientId: env.COGNITO_CLIENT_ID,
        Username: input.email,
        ConfirmationCode: input.confirmationCode,
        Password: input.newPassword,
      }),
    );
  } catch (error) {
    mapCognitoError(error);
  }
}

export async function logoutUser(accessToken: string): Promise<void> {
  try {
    await getClient().send(
      new GlobalSignOutCommand({
        AccessToken: accessToken,
      }),
    );
  } catch (error) {
    mapCognitoError(error);
  }
}

export async function verifyIdToken(token: string): Promise<JWTPayload> {
  const issuer = getCognitoIssuer();

  try {
    const { payload } = await jwtVerify(token, getJwks(), {
      issuer,
      algorithms: ['RS256'],
    });

    if (payload.token_use && payload.token_use !== 'id') {
      throw new CognitoAuthError('Token inválido', 'UNAUTHORIZED', 401);
    }

    return payload;
  } catch (error) {
    if (error instanceof CognitoAuthError) throw error;
    throw new CognitoAuthError('Token inválido ou expirado', 'UNAUTHORIZED', 401);
  }
}

export async function verifyAccessToken(token: string): Promise<JWTPayload> {
  const issuer = getCognitoIssuer();

  try {
    const { payload } = await jwtVerify(token, getJwks(), {
      issuer,
      algorithms: ['RS256'],
    });

    return payload;
  } catch {
    throw new CognitoAuthError('Token inválido ou expirado', 'UNAUTHORIZED', 401);
  }
}

export function extractUserFromToken(payload: JWTPayload): AuthUser {
  const sub = payload.sub;
  const email = payload.email as string | undefined;
  const name = payload.name as string | undefined;
  const userId = (payload['custom:userId'] as string | undefined) ?? sub;

  if (!sub || !email) {
    throw new CognitoAuthError('Token inválido', 'UNAUTHORIZED', 401);
  }

  return {
    userId: userId!,
    email,
    name: name ?? email.split('@')[0],
    cognitoSub: sub,
  };
}

export { decodeIdTokenPayload };
