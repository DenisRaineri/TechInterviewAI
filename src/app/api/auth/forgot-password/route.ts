import { NextRequest } from 'next/server';
import { forgotPasswordSchema } from '@/validators/auth.schema';
import { forgotPasswordUseCase } from '@/features/auth/auth.use-cases';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const POST = withApiHandler('auth.forgot-password', async (request: NextRequest) => {
  const body = await request.json();
  const input = forgotPasswordSchema.parse(body);
  const data = await forgotPasswordUseCase(input);
  return apiSuccess(data);
});
