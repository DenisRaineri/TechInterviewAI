import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { submitAnswerUseCase } from '@/features/interview/interview.use-cases';
import { submitAnswerSchema } from '@/validators/interview.schema';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const POST = withApiHandler('interview.submitAnswer', async (request: NextRequest, context) => {
  const user = await requireAuthUser(request);
  const { id } = await context!.params;
  const body = await request.json();
  const input = submitAnswerSchema.parse(body);
  const data = await submitAnswerUseCase(user.userId, id, input);
  return apiSuccess(data);
});
