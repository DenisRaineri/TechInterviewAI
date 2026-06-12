import { NextRequest } from 'next/server';
import { registerSchema } from '@/validators/auth.schema';
import { registerUseCase } from '@/features/auth/auth.use-cases';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const POST = withApiHandler('auth.register', async (request: NextRequest) => {
  const body = await request.json();
  const input = registerSchema.parse(body);
  const data = await registerUseCase(input);
  return apiSuccess(data, undefined, 201);
});
