import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { getAnalysisUseCase } from '@/features/analysis/analysis.use-cases';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler(
  'jobs.analysis.get',
  async (request: NextRequest, context) => {
    const user = await requireAuthUser(request);
    const { id: jobId, analysisId } = await context!.params;
    const data = await getAnalysisUseCase(user.userId, jobId, analysisId);
    return apiSuccess(data);
  },
);
