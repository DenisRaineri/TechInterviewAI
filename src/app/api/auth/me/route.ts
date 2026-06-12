import { NextRequest } from 'next/server';
import { getCurrentUserUseCase } from '@/features/auth/auth.use-cases';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('auth.me', async (request: NextRequest) => {
  const authUser = await requireAuthUser(request);
  const data = await getCurrentUserUseCase(authUser.userId);
  return apiSuccess(data);
});
