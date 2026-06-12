import { GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { Keys } from '@/lib/dynamodb-keys';
import { getDynamoDBClient, getTableName } from '@/lib/dynamodb';
import type { User, UserPreferences, UserStats } from '@/types/entities';

export interface CreateUserInput {
  userId: string;
  email: string;
  name: string;
  cognitoSub: string;
}

export class UserRepository {
  private get client() {
    return getDynamoDBClient();
  }

  private get tableName() {
    return getTableName();
  }

  async findById(userId: string): Promise<User | null> {
    const result = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.user.pk(userId),
          SK: Keys.user.sk(),
        },
      }),
    );

    return (result.Item as User | undefined) ?? null;
  }

  async create(input: CreateUserInput): Promise<User> {
    const now = new Date().toISOString();

    const user: User = {
      PK: Keys.user.pk(input.userId),
      SK: Keys.user.sk(),
      entityType: 'USER',
      userId: input.userId,
      email: input.email,
      name: input.name,
      cognitoSub: input.cognitoSub,
      preferences: {
        defaultSeniority: 'PLENO',
        language: 'pt-BR',
      },
      stats: {
        totalInterviews: 0,
        averageScore: 0,
      },
      createdAt: now,
      updatedAt: now,
    };

    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: user,
        ConditionExpression: 'attribute_not_exists(PK)',
      }),
    );

    return user;
  }

  async upsertProfile(input: CreateUserInput): Promise<User> {
    const existing = await this.findById(input.userId);
    if (existing) return existing;
    return this.create(input);
  }

  async updateStats(userId: string, stats: Partial<UserStats>): Promise<User> {
    const now = new Date().toISOString();

    const result = await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.user.pk(userId),
          SK: Keys.user.sk(),
        },
        UpdateExpression:
          'SET #stats = :stats, #updatedAt = :updatedAt',
        ExpressionAttributeNames: {
          '#stats': 'stats',
          '#updatedAt': 'updatedAt',
        },
        ExpressionAttributeValues: {
          ':stats': {
            totalInterviews: stats.totalInterviews ?? 0,
            averageScore: stats.averageScore ?? 0,
            ...(stats.lastInterviewAt ? { lastInterviewAt: stats.lastInterviewAt } : {}),
          },
          ':updatedAt': now,
        },
        ReturnValues: 'ALL_NEW',
      }),
    );

    return result.Attributes as User;
  }

  async incrementInterviewStats(userId: string, overallScore: number): Promise<User> {
    const existing = await this.findById(userId);
    if (!existing) {
      throw new Error('Usuário não encontrado');
    }

    const totalInterviews = existing.stats.totalInterviews + 1;
    const averageScore =
      Math.round(
        ((existing.stats.averageScore * existing.stats.totalInterviews + overallScore) /
          totalInterviews) *
          10,
      ) / 10;

    return this.updateStats(userId, {
      totalInterviews,
      averageScore,
      lastInterviewAt: new Date().toISOString(),
    });
  }

  async updatePreferences(userId: string, preferences: Partial<UserPreferences>): Promise<User> {
    const existing = await this.findById(userId);
    if (!existing) {
      throw new Error('Usuário não encontrado');
    }

    const now = new Date().toISOString();
    const updatedPreferences = { ...existing.preferences, ...preferences };

    const result = await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.user.pk(userId),
          SK: Keys.user.sk(),
        },
        UpdateExpression: 'SET #preferences = :preferences, #updatedAt = :updatedAt',
        ExpressionAttributeNames: {
          '#preferences': 'preferences',
          '#updatedAt': 'updatedAt',
        },
        ExpressionAttributeValues: {
          ':preferences': updatedPreferences,
          ':updatedAt': now,
        },
        ReturnValues: 'ALL_NEW',
      }),
    );

    return result.Attributes as User;
  }
}

export const userRepository = new UserRepository();
