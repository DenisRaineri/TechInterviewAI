import { NextRequest, after } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import {
  listResumesUseCase,
  processResumeUseCase,
  runResumeProcessingPipeline,
} from '@/features/resume/resume.use-cases';
import { processResumeSchema } from '@/validators/resume.schema';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('resume.list', async (request: NextRequest) => {
  const user = await requireAuthUser(request);
  const data = await listResumesUseCase(user.userId);
  return apiSuccess(data, undefined, 200);
});

export const POST = withApiHandler('resume.process', async (request: NextRequest) => {
  const user = await requireAuthUser(request);
  const body = await request.json();
  const input = processResumeSchema.parse(body);
  const data = await processResumeUseCase(user.userId, input);

  after(async () => {
    await runResumeProcessingPipeline(user.userId, input.resumeId);
  });

  return apiSuccess(data, undefined, 202);
});
