import { GetCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { Keys } from '@/lib/dynamodb-keys';
import { getDynamoDBClient, getTableName } from '@/lib/dynamodb';
import type { StudyPlan, StudyPlanStatus, StudyWeek } from '@/types/entities';
import type { StudyPlanProgress } from '@/types/entities';

export interface CreateStudyPlanInput {
  planId: string;
  userId: string;
  analysisId: string;
  jobId: string;
  durationWeeks: number;
  weeks: StudyWeek[];
  progress: StudyPlanProgress;
}

export class StudyPlanRepository {
  private get client() {
    return getDynamoDBClient();
  }

  private get tableName() {
    return getTableName();
  }

  async findById(userId: string, planId: string): Promise<StudyPlan | null> {
    const result = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.studyPlan.pk(userId),
          SK: Keys.studyPlan.sk(planId),
        },
      }),
    );

    return (result.Item as StudyPlan | undefined) ?? null;
  }

  async findByUser(userId: string, status?: StudyPlanStatus): Promise<StudyPlan[]> {
    const result = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: {
          ':pk': Keys.studyPlan.pk(userId),
          ':sk': 'STUDYPLAN#',
        },
        ScanIndexForward: false,
      }),
    );

    const plans = (result.Items as StudyPlan[] | undefined) ?? [];
    return status ? plans.filter((plan) => plan.status === status) : plans;
  }

  async findActivePlan(userId: string): Promise<StudyPlan | null> {
    const plans = await this.findByUser(userId, 'ACTIVE');
    return plans[0] ?? null;
  }

  async create(input: CreateStudyPlanInput): Promise<StudyPlan> {
    const now = new Date().toISOString();

    const plan: StudyPlan = {
      PK: Keys.studyPlan.pk(input.userId),
      SK: Keys.studyPlan.sk(input.planId),
      entityType: 'STUDYPLAN',
      planId: input.planId,
      userId: input.userId,
      analysisId: input.analysisId,
      jobId: input.jobId,
      durationWeeks: input.durationWeeks,
      status: 'ACTIVE',
      weeks: input.weeks,
      progress: input.progress,
      createdAt: now,
      updatedAt: now,
    };

    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: plan,
      }),
    );

    return plan;
  }

  async archiveActivePlans(userId: string): Promise<void> {
    const activePlans = await this.findByUser(userId, 'ACTIVE');
    const now = new Date().toISOString();

    await Promise.all(
      activePlans.map((plan) =>
        this.client.send(
          new UpdateCommand({
            TableName: this.tableName,
            Key: {
              PK: Keys.studyPlan.pk(userId),
              SK: Keys.studyPlan.sk(plan.planId),
            },
            UpdateExpression: 'SET #status = :status, #updatedAt = :updatedAt',
            ExpressionAttributeNames: {
              '#status': 'status',
              '#updatedAt': 'updatedAt',
            },
            ExpressionAttributeValues: {
              ':status': 'ARCHIVED',
              ':updatedAt': now,
            },
          }),
        ),
      ),
    );
  }

  async updatePlan(
    userId: string,
    planId: string,
    weeks: StudyWeek[],
    progress: StudyPlanProgress,
    status?: StudyPlanStatus,
  ): Promise<StudyPlan> {
    const now = new Date().toISOString();

    const result = await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.studyPlan.pk(userId),
          SK: Keys.studyPlan.sk(planId),
        },
        UpdateExpression: status
          ? 'SET weeks = :weeks, progress = :progress, #status = :status, updatedAt = :updatedAt'
          : 'SET weeks = :weeks, progress = :progress, updatedAt = :updatedAt',
        ExpressionAttributeNames: status ? { '#status': 'status' } : undefined,
        ExpressionAttributeValues: {
          ':weeks': weeks,
          ':progress': progress,
          ':updatedAt': now,
          ...(status ? { ':status': status } : {}),
        },
        ReturnValues: 'ALL_NEW',
      }),
    );

    return result.Attributes as StudyPlan;
  }
}

export const studyPlanRepository = new StudyPlanRepository();

export function toStudyPlanResponse(plan: StudyPlan) {
  return {
    planId: plan.planId,
    analysisId: plan.analysisId,
    jobId: plan.jobId,
    durationWeeks: plan.durationWeeks,
    status: plan.status,
    weeks: plan.weeks,
    progress: plan.progress,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
  };
}
