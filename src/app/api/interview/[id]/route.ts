import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { getSessionUseCase } from '@/features/interview/interview.use-cases';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('interview.get', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const data = await getSessionUseCase(user.userId, id);
  return apiSuccess(data);
});
