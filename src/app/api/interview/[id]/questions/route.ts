import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { getSessionQuestionsUseCase } from '@/features/interview/interview.use-cases';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('interview.questions', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const data = await getSessionQuestionsUseCase(user.userId, id);
  return apiSuccess(data);
});
