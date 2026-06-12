import { NextRequest } from 'next/server';
import { resetPasswordSchema } from '@/validators/auth.schema';
import { resetPasswordUseCase } from '@/features/auth/auth.use-cases';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const POST = withApiHandler('auth.reset-password', async (request: NextRequest) => {
  const body = await request.json();
  const input = resetPasswordSchema.parse(body);
  const data = await resetPasswordUseCase(input);
  return apiSuccess(data);
});
