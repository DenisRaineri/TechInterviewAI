import { NextRequest, after } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { completeSessionUseCase } from '@/features/interview/interview.use-cases';
import { runEvaluationPipeline } from '@/features/evaluation/evaluate-session.use-case';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const POST = withApiHandler('interview.complete', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const data = await completeSessionUseCase(user.userId, id);

  after(async () => {
    await runEvaluationPipeline(user.userId, id);
  });

  return apiSuccess(data, undefined, 202);
});
