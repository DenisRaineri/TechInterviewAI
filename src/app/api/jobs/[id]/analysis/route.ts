import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import {
  analyzeCompatibilityUseCase,
  listAnalysesUseCase,
} from '@/features/analysis/analysis.use-cases';
import { analyzeCompatibilitySchema } from '@/validators/job.schema';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('jobs.analysis.list', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const data = await listAnalysesUseCase(user.userId, id);
  return apiSuccess(data);
});

export const POST = withApiHandler('jobs.analysis.create', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id: jobId } = await context!.params;
  const body = await request.json();
  const input = analyzeCompatibilitySchema.parse(body);
  const data = await analyzeCompatibilityUseCase(user.userId, jobId, input.resumeId);
  return apiSuccess(data);
});
