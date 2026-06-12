import { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { CognitoAuthError, extractUserFromToken, verifyAccessToken, verifyIdToken } from '@/services/cognito.service';
import { ResumeError } from '@/features/resume/resume.use-cases';
import { isDomainError } from '@/utils/domain-error';
import { AUTH_COOKIES } from '@/features/auth/auth-cookies';
import type { AuthUser } from '@/types/entities';

async function verifyMockToken(token: string): Promise<AuthUser | null> {
  const secret = process.env.JWT_SECRET;
  if (!secret) return null;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    return extractUserFromToken(payload);
  } catch {
    return null;
  }
}

export async function getAuthUserFromRequest(request: NextRequest): Promise<AuthUser | null> {
  const authHeader = request.headers.get('authorization');
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;

  const accessToken = bearerToken ?? request.cookies.get(AUTH_COOKIES.accessToken)?.value;
  const idToken = request.cookies.get(AUTH_COOKIES.idToken)?.value;

  if (!accessToken && !idToken) return null;

  // Mock auth: verify with local HS256 secret instead of Cognito JWKS
  if (process.env.MOCK_AUTH === 'true') {
    return verifyMockToken(idToken ?? accessToken ?? '');
  }

  try {
    if (accessToken) {
      await verifyAccessToken(accessToken);
    }

    const tokenForUser = idToken ?? accessToken;
    if (!tokenForUser) return null;

    const payload = idToken
      ? await verifyIdToken(idToken)
      : await verifyAccessToken(accessToken!);

    return extractUserFromToken(payload);
  } catch {
    return null;
  }
}

export async function requireAuthUser(request: NextRequest): Promise<AuthUser> {
  const user = await getAuthUserFromRequest(request);
  if (!user) {
    throw new CognitoAuthError('Não autorizado', 'UNAUTHORIZED', 401);
  }
  return user;
}

export function handleAuthError(error: unknown) {
  if (error instanceof CognitoAuthError) {
    return {
      code: error.code,
      message: error.message,
      statusCode: error.statusCode,
    };
  }

  if (error instanceof ResumeError || isDomainError(error)) {
    return {
      code: error.code,
      message: error.message,
      statusCode: error.statusCode,
    };
  }

  return {
    code: 'INTERNAL_ERROR',
    message: error instanceof Error ? error.message : 'Erro interno',
    statusCode: 500,
  };
}
