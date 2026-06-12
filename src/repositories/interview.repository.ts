import {
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { Keys } from '@/lib/dynamodb-keys';
import { getDynamoDBClient, getTableName } from '@/lib/dynamodb';
import type {
  Answer,
  Feedback,
  InterviewSession,
  Question,
  SessionProgress,
  SessionStatus,
} from '@/types/entities';

export interface CreateSessionInput {
  session: InterviewSession;
  questions: Question[];
}

export class InterviewRepository {
  private get client() {
    return getDynamoDBClient();
  }

  private get tableName() {
    return getTableName();
  }

  async createSessionWithQuestions(input: CreateSessionInput): Promise<InterviewSession> {
    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: input.session,
      }),
    );

    await Promise.all(
      input.questions.map((question) =>
        this.client.send(
          new PutCommand({
            TableName: this.tableName,
            Item: question,
          }),
        ),
      ),
    );

    return input.session;
  }

  async findSessionById(userId: string, sessionId: string): Promise<InterviewSession | null> {
    const result = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.session.pk(userId),
          SK: Keys.session.sk(sessionId),
        },
      }),
    );

    return (result.Item as InterviewSession | undefined) ?? null;
  }

  async listSessions(
    userId: string,
    options: { limit?: number; status?: SessionStatus; nextToken?: string } = {},
  ): Promise<{ sessions: InterviewSession[]; nextToken?: string }> {
    const limit = options.limit ?? 10;
    const expressionAttributeValues: Record<string, unknown> = {
      ':pk': Keys.session.gsi2pk(userId),
      ':sk': 'SESSION#',
    };

    const result = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'GSI2',
        KeyConditionExpression: 'GSI2PK = :pk AND begins_with(GSI2SK, :sk)',
        ExpressionAttributeValues: expressionAttributeValues,
        ScanIndexForward: false,
        Limit: limit,
        ...(options.nextToken ? { ExclusiveStartKey: JSON.parse(options.nextToken) } : {}),
        ...(options.status
          ? {
              FilterExpression: '#status = :status',
              ExpressionAttributeNames: { '#status': 'status' },
              ExpressionAttributeValues: {
                ...expressionAttributeValues,
                ':status': options.status,
              },
            }
          : {}),
      }),
    );

    const sessions = (result.Items as InterviewSession[] | undefined) ?? [];

    return {
      sessions,
      nextToken: result.LastEvaluatedKey ? JSON.stringify(result.LastEvaluatedKey) : undefined,
    };
  }

  async updateSession(
    userId: string,
    sessionId: string,
    updates: Partial<
      Pick<
        InterviewSession,
        'status' | 'progress' | 'startedAt' | 'completedAt' | 'overallScore'
      >
    >,
  ): Promise<InterviewSession> {
    const now = new Date().toISOString();
    const entries = Object.entries(updates).filter(([, value]) => value !== undefined);

    const updateParts = ['#updatedAt = :updatedAt', ...entries.map(([key]) => `#${key} = :${key}`)];
    const names: Record<string, string> = { '#updatedAt': 'updatedAt' };
    const values: Record<string, unknown> = { ':updatedAt': now };

    for (const [key, value] of entries) {
      names[`#${key}`] = key;
      values[`:${key}`] = value;
    }

    const result = await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.session.pk(userId),
          SK: Keys.session.sk(sessionId),
        },
        UpdateExpression: `SET ${updateParts.join(', ')}`,
        ExpressionAttributeNames: names,
        ExpressionAttributeValues: values,
        ReturnValues: 'ALL_NEW',
      }),
    );

    return result.Attributes as InterviewSession;
  }

  async findQuestionsBySession(sessionId: string): Promise<Question[]> {
    const result = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: {
          ':pk': Keys.question.pk(sessionId),
          ':sk': 'QUESTION#',
        },
      }),
    );

    const questions = (result.Items as Question[] | undefined) ?? [];
    return questions.sort((a, b) => a.order - b.order);
  }

  async findQuestionById(sessionId: string, questionId: string): Promise<Question | null> {
    const questions = await this.findQuestionsBySession(sessionId);
    return questions.find((question) => question.questionId === questionId) ?? null;
  }

  async findAnswersBySession(sessionId: string): Promise<Answer[]> {
    const result = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: {
          ':pk': Keys.answer.pk(sessionId),
          ':sk': 'ANSWER#',
        },
      }),
    );

    const answers = (result.Items as Answer[] | undefined) ?? [];
    return answers.sort((a, b) => a.order - b.order);
  }

  async findAnswerByQuestionId(sessionId: string, questionId: string): Promise<Answer | null> {
    const answers = await this.findAnswersBySession(sessionId);
    return answers.find((answer) => answer.questionId === questionId) ?? null;
  }

  async saveAnswer(answer: Answer): Promise<Answer> {
    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: answer,
      }),
    );

    return answer;
  }

  async saveFeedback(feedback: Feedback): Promise<Feedback> {
    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: feedback,
      }),
    );

    return feedback;
  }

  async findFeedback(sessionId: string): Promise<Feedback | null> {
    const result = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.feedback.pk(sessionId),
          SK: Keys.feedback.sk(),
        },
      }),
    );

    return (result.Item as Feedback | undefined) ?? null;
  }
}

export const interviewRepository = new InterviewRepository();

export function toQuestionPublic(question: Question) {
  return {
    questionId: question.questionId,
    order: question.order,
    type: question.type,
    category: question.category,
    difficulty: question.difficulty,
    text: question.text,
    suggestedTimeMinutes: question.suggestedTimeMinutes,
    tags: question.tags,
  };
}

export function toSessionSummary(session: InterviewSession) {
  return {
    sessionId: session.sessionId,
    jobId: session.jobId,
    resumeId: session.resumeId,
    status: session.status,
    config: session.config,
    progress: session.progress,
    overallScore: session.overallScore,
    startedAt: session.startedAt,
    completedAt: session.completedAt,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
  };
}

export function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function buildProgress(
  totalQuestions: number,
  answeredQuestions: number,
): SessionProgress {
  return {
    totalQuestions,
    answeredQuestions,
    currentQuestionIndex: Math.min(answeredQuestions, Math.max(totalQuestions - 1, 0)),
  };
}
