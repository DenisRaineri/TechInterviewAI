import { NextRequest } from 'next/server';
import { requireAuthUser } from '@/features/auth/auth.middleware';
import { updateTopicUseCase } from '@/features/study-plan/study-plan.use-cases';
import { updateTopicSchema } from '@/validators/study-plan.schema';
import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const PATCH = withApiHandler(
  'studyPlan.updateTopic',
  async (request: NextRequest, context) => {
    const user = await requireAuthUser(request);
    const { id, topicId } = await context!.params;
    const body = await request.json();
    const input = updateTopicSchema.parse(body);
    const data = await updateTopicUseCase(user.userId, id, topicId, input.completed);
    return apiSuccess(data);
  },
);
