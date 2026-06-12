import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { createJobUseCase, listJobsUseCase } from '@/features/job/job.use-cases';
import { createJobSchema } from '@/validators/job.schema';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('jobs.list', async (request: NextRequest) => {
  const user = await requireAuthUser(request);
  const data = await listJobsUseCase(user.userId);
  return apiSuccess(data);
});

export const POST = withApiHandler('jobs.create', async (request: NextRequest) => {
  const user = await requireAuthUser(request);
  const body = await request.json();
  const input = createJobSchema.parse(body);
  const data = await createJobUseCase(user.userId, input);
  return apiSuccess(data, undefined, 201);
});
