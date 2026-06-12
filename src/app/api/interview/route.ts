import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import {
  createSessionUseCase,
  listSessionsUseCase,
} from '@/features/interview/interview.use-cases';
import { createSessionSchema, listSessionsQuerySchema } from '@/validators/interview.schema';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('interview.list', async (request: NextRequest) => {
  const user = await requireAuthUser(request);
  const params = Object.fromEntries(request.nextUrl.searchParams);
  const query = listSessionsQuerySchema.parse(params);
  const data = await listSessionsUseCase(user.userId, query);
  return apiSuccess(data);
});

export const POST = withApiHandler('interview.create', async (request: NextRequest) => {
  const user = await requireAuthUser(request);
  const body = await request.json();
  const input = createSessionSchema.parse(body);
  const data = await createSessionUseCase(user.userId, input);
  return apiSuccess(data, undefined, 201);
});
