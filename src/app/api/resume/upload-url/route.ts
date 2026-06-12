import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { createUploadUrlUseCase } from '@/features/resume/resume.use-cases';
import { uploadUrlSchema } from '@/validators/resume.schema';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const POST = withApiHandler('resume.upload-url', async (request: NextRequest) => {
  const user = await requireAuthUser(request);
  const body = await request.json();
  const input = uploadUrlSchema.parse(body);
  const data = await createUploadUrlUseCase(user.userId, input);
  return apiSuccess(data);
});
