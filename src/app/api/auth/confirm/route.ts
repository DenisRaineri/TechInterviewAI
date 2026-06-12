import { NextRequest } from 'next/server';
import { confirmRegistrationSchema } from '@/validators/auth.schema';
import { confirmRegistrationUseCase } from '@/features/auth/auth.use-cases';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const POST = withApiHandler('auth.confirm', async (request: NextRequest) => {
  const body = await request.json();
  const input = confirmRegistrationSchema.parse(body);
  const data = await confirmRegistrationUseCase(input);
  return apiSuccess(data);
});
