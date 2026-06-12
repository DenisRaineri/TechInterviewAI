import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { getEvaluationResultUseCase } from '@/features/evaluation/evaluate-session.use-case';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('interview.result', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const data = await getEvaluationResultUseCase(user.userId, id);

  if (data.status === 'EVALUATING') {
    return apiSuccess(data, undefined, 202);
  }

  return apiSuccess(data);
});
