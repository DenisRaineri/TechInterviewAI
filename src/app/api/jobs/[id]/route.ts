import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import {
  deleteJobUseCase,
  getJobUseCase,
  updateJobUseCase,
} from '@/features/job/job.use-cases';
import { updateJobSchema } from '@/validators/job.schema';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('jobs.get', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const data = await getJobUseCase(user.userId, id);
  return apiSuccess(data);
});

export const PATCH = withApiHandler('jobs.update', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const body = await request.json();
  const input = updateJobSchema.parse(body);
  const data = await updateJobUseCase(user.userId, id, input);
  return apiSuccess(data);
});

export const DELETE = withApiHandler('jobs.delete', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const data = await deleteJobUseCase(user.userId, id);
  return apiSuccess(data);
});
