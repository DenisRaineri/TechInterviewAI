import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import {
  generateStudyPlanUseCase,
  listStudyPlansUseCase,
} from '@/features/study-plan/study-plan.use-cases';
import { createStudyPlanSchema, listStudyPlansQuerySchema } from '@/validators/study-plan.schema';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('studyPlan.list', async (request: NextRequest) => {
  const user = await requireAuthUser(request);
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const query = listStudyPlansQuerySchema.parse(params);
  const data = await listStudyPlansUseCase(user.userId, query.status);
  return apiSuccess(data);
});

export const POST = withApiHandler('studyPlan.create', async (request: NextRequest) => {
  const user = await requireAuthUser(request);
  const body = await request.json();
  const input = createStudyPlanSchema.parse(body);
  const data = await generateStudyPlanUseCase(user.userId, input);
  return apiSuccess(data, undefined, 201);
});
