import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { getStudyPlanUseCase } from '@/features/study-plan/study-plan.use-cases';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('studyPlan.get', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const data = await getStudyPlanUseCase(user.userId, id);
  return apiSuccess(data);
});
