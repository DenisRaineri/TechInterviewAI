import { NextRequest } from 'next/server';
import { logoutUseCase } from '@/features/auth/auth.use-cases';
import {
  clearAuthCookies,
  getAccessTokenFromCookies,
} from '@/features/auth/auth-cookies';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const POST = withApiHandler('auth.logout', async (request: NextRequest) => {
  await requireAuthUser(request);
  const accessToken = await getAccessTokenFromCookies();

  if (accessToken) {
    await logoutUseCase(accessToken);
  }

  await clearAuthCookies();
  return apiSuccess({ message: 'Logout realizado com sucesso' });
});
