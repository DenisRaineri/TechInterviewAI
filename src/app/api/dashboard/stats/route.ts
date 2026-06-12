import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { getDashboardStatsUseCase } from '@/features/dashboard/get-stats.use-case';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('dashboard.stats', async (request: NextRequest) => {
  const user = await requireAuthUser(request);
  const data = await getDashboardStatsUseCase(user.userId);
  return apiSuccess(data);
});
