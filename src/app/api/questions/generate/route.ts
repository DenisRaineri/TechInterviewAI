import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { generateQuestionsUseCase } from '@/features/interview/interview.use-cases';
import { generateQuestionsSchema } from '@/validators/interview.schema';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const POST = withApiHandler('questions.generate', async (request: NextRequest) => {
  const user = await requireAuthUser(request);
  const body = await request.json();
  const input = generateQuestionsSchema.parse(body);
  const data = await generateQuestionsUseCase(user.userId, input);
  return apiSuccess(data);
});
