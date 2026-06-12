import { NextRequest } from 'next/server';
import { loginSchema } from '@/validators/auth.schema';
import { loginUseCase } from '@/features/auth/auth.use-cases';
import { setAuthCookies } from '@/features/auth/auth-cookies';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const POST = withApiHandler('auth.login', async (request: NextRequest) => {
  const body = await request.json();
  const input = loginSchema.parse(body);
  const { tokens, user } = await loginUseCase(input);

  await setAuthCookies(tokens);

  return apiSuccess({
    accessToken: tokens.accessToken,
    idToken: tokens.idToken,
    refreshToken: tokens.refreshToken,
    expiresIn: tokens.expiresIn,
    tokenType: 'Bearer',
    user: {
      userId: user.userId,
      email: user.email,
      name: user.name,
    },
  });
});
