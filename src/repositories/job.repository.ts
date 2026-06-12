import { GetCommand, PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { Keys } from '@/lib/dynamodb-keys';
import { getDynamoDBClient, getTableName } from '@/lib/dynamodb';
import type { JobDescription, Seniority } from '@/types/entities';

export interface CreateJobInput {
  jobId: string;
  userId: string;
  title: string;
  company: string;
  description: string;
  requiredTechnologies: string[];
  seniority: Seniority;
  location?: string;
}

export class JobRepository {
  private get client() {
    return getDynamoDBClient();
  }

  private get tableName() {
    return getTableName();
  }

  async findById(userId: string, jobId: string): Promise<JobDescription | null> {
    const result = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.job.pk(userId),
          SK: Keys.job.sk(jobId),
        },
      }),
    );

    return (result.Item as JobDescription | undefined) ?? null;
  }

  async findByUser(userId: string, activeOnly = true): Promise<JobDescription[]> {
    const result = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: {
          ':pk': Keys.job.pk(userId),
          ':sk': 'JOB#',
        },
        ScanIndexForward: false,
      }),
    );

    const jobs = (result.Items as JobDescription[] | undefined) ?? [];
    return activeOnly ? jobs.filter((job) => job.isActive) : jobs;
  }

  async create(input: CreateJobInput): Promise<JobDescription> {
    const now = new Date().toISOString();

    const job: JobDescription = {
      PK: Keys.job.pk(input.userId),
      SK: Keys.job.sk(input.jobId),
      GSI1PK: Keys.job.gsi1pk(input.jobId),
      GSI1SK: Keys.job.gsi1sk(input.userId),
      entityType: 'JOB',
      jobId: input.jobId,
      userId: input.userId,
      title: input.title,
      company: input.company,
      description: input.description,
      requiredTechnologies: input.requiredTechnologies,
      seniority: input.seniority,
      location: input.location,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: job,
      }),
    );

    return job;
  }

  async update(
    userId: string,
    jobId: string,
    data: Partial<Omit<CreateJobInput, 'jobId' | 'userId'>>,
  ): Promise<JobDescription> {
    const now = new Date().toISOString();
    const updates: string[] = ['#updatedAt = :updatedAt'];
    const names: Record<string, string> = { '#updatedAt': 'updatedAt' };
    const values: Record<string, unknown> = { ':updatedAt': now };

    const fields: (keyof typeof data)[] = [
      'title',
      'company',
      'description',
      'requiredTechnologies',
      'seniority',
      'location',
    ];

    for (const field of fields) {
      if (data[field] !== undefined) {
        updates.push(`#${field} = :${field}`);
        names[`#${field}`] = field;
        values[`:${field}`] = data[field];
      }
    }

    const result = await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.job.pk(userId),
          SK: Keys.job.sk(jobId),
        },
        UpdateExpression: `SET ${updates.join(', ')}`,
        ExpressionAttributeNames: names,
        ExpressionAttributeValues: values,
        ReturnValues: 'ALL_NEW',
      }),
    );

    return result.Attributes as JobDescription;
  }

  async softDelete(userId: string, jobId: string): Promise<void> {
    await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.job.pk(userId),
          SK: Keys.job.sk(jobId),
        },
        UpdateExpression: 'SET isActive = :isActive, updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':isActive': false,
          ':updatedAt': new Date().toISOString(),
        },
      }),
    );
  }
}

export const jobRepository = new JobRepository();

export function toJobResponse(job: JobDescription) {
  return {
    jobId: job.jobId,
    title: job.title,
    company: job.company,
    description: job.description,
    requiredTechnologies: job.requiredTechnologies,
    seniority: job.seniority,
    location: job.location,
    isActive: job.isActive,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}
