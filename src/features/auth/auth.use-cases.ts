import { randomUUID } from 'crypto';
import { SignJWT } from 'jose';
import {
  CognitoAuthError,
  confirmRegistration,
  forgotPassword,
  loginUser,
  logoutUser,
  refreshAuthTokens,
  registerUser,
  resetPassword,
} from '@/services/cognito.service';
import { userRepository } from '@/repositories/user.repository';
import type {
  ConfirmRegistrationInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
} from '@/validators/auth.schema';
import type { AuthTokens, AuthUser } from '@/types/entities';

export async function registerUseCase(input: RegisterInput) {
  const userId = randomUUID();

  const result = await registerUser({
    email: input.email,
    password: input.password,
    name: input.name,
    userId,
  });

  return {
    userId: result.userId,
    email: input.email,
    confirmationRequired: result.confirmationRequired,
    message: 'Verifique seu email para confirmar o cadastro',
  };
}

export async function confirmRegistrationUseCase(input: ConfirmRegistrationInput) {
  await confirmRegistration(input);
  return { message: 'Conta confirmada com sucesso' };
}

async function mockLoginUseCase(input: LoginInput): Promise<{ tokens: AuthTokens; user: AuthUser }> {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new CognitoAuthError('JWT_SECRET não configurado', 'INTERNAL_ERROR', 500);

  const key = new TextEncoder().encode(secret);
  const userId = randomUUID();
  const name = input.email.split('@')[0];
  const expiresIn = 3600;

  const token = await new SignJWT({
    sub: userId,
    email: input.email,
    name,
    'custom:userId': userId,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1h')
    .sign(key);

  const user: AuthUser = { userId, email: input.email, name, cognitoSub: userId };
  const tokens: AuthTokens = { accessToken: token, idToken: token, refreshToken: token, expiresIn };

  await userRepository.upsertProfile({ userId, email: input.email, name, cognitoSub: userId });

  return { tokens, user };
}

export async function loginUseCase(input: LoginInput) {
  if (process.env.MOCK_AUTH === 'true') {
    return mockLoginUseCase(input);
  }

  const { tokens, user } = await loginUser(input);

  await userRepository.upsertProfile({
    userId: user.userId,
    email: user.email,
    name: user.name,
    cognitoSub: user.cognitoSub,
  });

  return { tokens, user };
}

export async function refreshTokenUseCase(refreshToken: string) {
  const tokens = await refreshAuthTokens(refreshToken);
  return tokens;
}

export async function forgotPasswordUseCase(input: ForgotPasswordInput) {
  await forgotPassword(input.email);
  return { message: 'Código de recuperação enviado para o email' };
}

export async function resetPasswordUseCase(input: ResetPasswordInput) {
  await resetPassword(input);
  return { message: 'Senha alterada com sucesso' };
}

export async function logoutUseCase(accessToken: string) {
  await logoutUser(accessToken);
  return { message: 'Logout realizado com sucesso' };
}

export async function getCurrentUserUseCase(userId: string) {
  const user = await userRepository.findById(userId);
  if (!user) {
    throw new CognitoAuthError('Usuário não encontrado', 'NOT_FOUND', 404);
  }

  return {
    userId: user.userId,
    email: user.email,
    name: user.name,
    preferences: user.preferences,
    stats: user.stats,
    createdAt: user.createdAt,
  };
}

export { CognitoAuthError };
