import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import {
  deleteResumeUseCase,
  getResumeUseCase,
  updateResumeUseCase,
} from '@/features/resume/resume.use-cases';
import { updateResumeSchema } from '@/validators/resume.schema';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('resume.get', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const data = await getResumeUseCase(user.userId, id);
  return apiSuccess(data);
});

export const PATCH = withApiHandler('resume.update', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const body = await request.json();
  const input = updateResumeSchema.parse(body);
  const data = await updateResumeUseCase(user.userId, id, input);
  return apiSuccess(data);
});

export const DELETE = withApiHandler('resume.delete', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const data = await deleteResumeUseCase(user.userId, id);
  return apiSuccess(data);
});
