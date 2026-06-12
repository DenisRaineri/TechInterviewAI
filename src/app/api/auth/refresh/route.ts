import { NextRequest } from 'next/server';
import { refreshTokenSchema } from '@/validators/auth.schema';
import { refreshTokenUseCase } from '@/features/auth/auth.use-cases';
import { setAuthCookies, getRefreshTokenFromCookies } from '@/features/auth/auth-cookies';
import { withApiHandler, apiSuccess, apiError } from '@/utils/api-handler';

export const POST = withApiHandler('auth.refresh', async (request: NextRequest) => {
  const body = await request.json().catch(() => ({}));
  const cookieRefreshToken = await getRefreshTokenFromCookies();
  const parsed = refreshTokenSchema.safeParse({
    refreshToken: body.refreshToken ?? cookieRefreshToken,
  });

  if (!parsed.success) {
    return apiError('UNAUTHORIZED', 'Refresh token ausente', 401);
  }

  const tokens = await refreshTokenUseCase(parsed.data.refreshToken);
  await setAuthCookies(tokens);

  return apiSuccess({
    accessToken: tokens.accessToken,
    idToken: tokens.idToken,
    expiresIn: tokens.expiresIn,
  });
});
