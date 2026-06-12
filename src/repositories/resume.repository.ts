import {
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import { Keys } from '@/lib/dynamodb-keys';
import { getDynamoDBClient, getTableName } from '@/lib/dynamodb';
import type { ParsedResumeData, Resume, ResumeStatus } from '@/types/entities';

export interface CreateResumeInput {
  resumeId: string;
  userId: string;
  fileName: string;
  s3Key: string;
  s3Bucket: string;
  fileSizeBytes: number;
  mimeType: string;
}

export class ResumeRepository {
  private get client() {
    return getDynamoDBClient();
  }

  private get tableName() {
    return getTableName();
  }

  async findById(userId: string, resumeId: string): Promise<Resume | null> {
    const result = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.resume.pk(userId),
          SK: Keys.resume.sk(resumeId),
        },
      }),
    );

    return (result.Item as Resume | undefined) ?? null;
  }

  async findByUser(userId: string, limit = 20): Promise<Resume[]> {
    const result = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        KeyConditionExpression: 'PK = :pk AND begins_with(SK, :sk)',
        ExpressionAttributeValues: {
          ':pk': Keys.resume.pk(userId),
          ':sk': 'RESUME#',
        },
        ScanIndexForward: false,
        Limit: limit,
      }),
    );

    return (result.Items as Resume[] | undefined) ?? [];
  }

  async findActiveByUser(userId: string): Promise<Resume | null> {
    const resumes = await this.findByUser(userId);
    return resumes.find((resume) => resume.isActive) ?? null;
  }

  async create(input: CreateResumeInput): Promise<Resume> {
    const now = new Date().toISOString();

    const resume: Resume = {
      PK: Keys.resume.pk(input.userId),
      SK: Keys.resume.sk(input.resumeId),
      GSI1PK: Keys.resume.gsi1pk(input.resumeId),
      GSI1SK: Keys.resume.gsi1sk(input.userId),
      entityType: 'RESUME',
      resumeId: input.resumeId,
      userId: input.userId,
      fileName: input.fileName,
      s3Key: input.s3Key,
      s3Bucket: input.s3Bucket,
      fileSizeBytes: input.fileSizeBytes,
      mimeType: input.mimeType,
      status: 'UPLOADING',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: resume,
        ConditionExpression: 'attribute_not_exists(PK)',
      }),
    );

    return resume;
  }

  async deactivateAllForUser(userId: string): Promise<void> {
    const resumes = await this.findByUser(userId, 50);
    const activeResumes = resumes.filter((resume) => resume.isActive);

    await Promise.all(
      activeResumes.map((resume) =>
        this.client.send(
          new UpdateCommand({
            TableName: this.tableName,
            Key: {
              PK: Keys.resume.pk(userId),
              SK: Keys.resume.sk(resume.resumeId),
            },
            UpdateExpression: 'SET isActive = :isActive, updatedAt = :updatedAt',
            ExpressionAttributeValues: {
              ':isActive': false,
              ':updatedAt': new Date().toISOString(),
            },
          }),
        ),
      ),
    );
  }

  async updateStatus(
    userId: string,
    resumeId: string,
    status: ResumeStatus,
    extra?: {
      rawText?: string;
      parsedData?: ParsedResumeData;
      errorMessage?: string;
    },
  ): Promise<Resume> {
    const now = new Date().toISOString();
    const updates = ['#status = :status', '#updatedAt = :updatedAt'];
    const names: Record<string, string> = {
      '#status': 'status',
      '#updatedAt': 'updatedAt',
    };
    const values: Record<string, unknown> = {
      ':status': status,
      ':updatedAt': now,
    };

    if (extra?.rawText !== undefined) {
      updates.push('#rawText = :rawText');
      names['#rawText'] = 'rawText';
      values[':rawText'] = extra.rawText;
    }

    if (extra?.parsedData !== undefined) {
      updates.push('#parsedData = :parsedData');
      names['#parsedData'] = 'parsedData';
      values[':parsedData'] = extra.parsedData;
    }

    if (extra?.errorMessage !== undefined) {
      updates.push('#errorMessage = :errorMessage');
      names['#errorMessage'] = 'errorMessage';
      values[':errorMessage'] = extra.errorMessage;
    }

    const result = await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.resume.pk(userId),
          SK: Keys.resume.sk(resumeId),
        },
        UpdateExpression: `SET ${updates.join(', ')}`,
        ExpressionAttributeNames: names,
        ExpressionAttributeValues: values,
        ReturnValues: 'ALL_NEW',
      }),
    );

    return result.Attributes as Resume;
  }

  async updateParsedData(
    userId: string,
    resumeId: string,
    parsedData: ParsedResumeData,
  ): Promise<Resume> {
    const now = new Date().toISOString();

    const result = await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.resume.pk(userId),
          SK: Keys.resume.sk(resumeId),
        },
        UpdateExpression: 'SET parsedData = :parsedData, updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':parsedData': parsedData,
          ':updatedAt': now,
        },
        ReturnValues: 'ALL_NEW',
      }),
    );

    return result.Attributes as Resume;
  }

  async softDelete(userId: string, resumeId: string): Promise<void> {
    await this.client.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.resume.pk(userId),
          SK: Keys.resume.sk(resumeId),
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

export const resumeRepository = new ResumeRepository();

export function toResumeResponse(resume: Resume) {
  return {
    resumeId: resume.resumeId,
    fileName: resume.fileName,
    status: resume.status,
    isActive: resume.isActive,
    fileSizeBytes: resume.fileSizeBytes,
    parsedData: resume.parsedData,
    errorMessage: resume.errorMessage,
    createdAt: resume.createdAt,
    updatedAt: resume.updatedAt,
  };
}
