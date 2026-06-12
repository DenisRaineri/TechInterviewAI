import { GetCommand, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { Keys } from '@/lib/dynamodb-keys';
import { getDynamoDBClient, getTableName } from '@/lib/dynamodb';
import type { Analysis } from '@/types/entities';
import type { AnalysisResponse } from '@/validators/analysis-response.schema';

export interface CreateAnalysisInput extends AnalysisResponse {
  analysisId: string;
  userId: string;
  resumeId: string;
  jobId: string;
}

export class AnalysisRepository {
  private get client() {
    return getDynamoDBClient();
  }

  private get tableName() {
    return getTableName();
  }

  async findById(userId: string, analysisId: string): Promise<Analysis | null> {
    const result = await this.client.send(
      new GetCommand({
        TableName: this.tableName,
        Key: {
          PK: Keys.analysis.pk(userId),
          SK: Keys.analysis.sk(analysisId),
        },
      }),
    );

    return (result.Item as Analysis | undefined) ?? null;
  }

  async findByJob(userId: string, jobId: string): Promise<Analysis[]> {
    const result = await this.client.send(
      new QueryCommand({
        TableName: this.tableName,
        IndexName: 'GSI1',
        KeyConditionExpression: 'GSI1PK = :gsi1pk AND begins_with(GSI1SK, :gsi1sk)',
        ExpressionAttributeValues: {
          ':gsi1pk': Keys.analysis.gsi1pk(jobId),
          ':gsi1sk': 'ANALYSIS#',
        },
        ScanIndexForward: false,
      }),
    );

    const analyses = (result.Items as Analysis[] | undefined) ?? [];
    return analyses.filter((a) => a.userId === userId);
  }

  async create(input: CreateAnalysisInput): Promise<Analysis> {
    const now = new Date().toISOString();

    const analysis: Analysis = {
      PK: Keys.analysis.pk(input.userId),
      SK: Keys.analysis.sk(input.analysisId),
      GSI1PK: Keys.analysis.gsi1pk(input.jobId),
      GSI1SK: Keys.analysis.gsi1sk(input.analysisId),
      entityType: 'ANALYSIS',
      analysisId: input.analysisId,
      userId: input.userId,
      resumeId: input.resumeId,
      jobId: input.jobId,
      matchScore: input.matchScore,
      pontosFortes: input.pontosFortes,
      pontosFracos: input.pontosFracos,
      habilidadesAusentes: input.habilidadesAusentes,
      recomendacoes: input.recomendacoes,
      technologiesPresent: input.technologiesPresent,
      technologiesMissing: input.technologiesMissing,
      createdAt: now,
    };

    await this.client.send(
      new PutCommand({
        TableName: this.tableName,
        Item: analysis,
      }),
    );

    return analysis;
  }
}

export const analysisRepository = new AnalysisRepository();

export function toAnalysisResponse(analysis: Analysis) {
  return {
    analysisId: analysis.analysisId,
    resumeId: analysis.resumeId,
    jobId: analysis.jobId,
    matchScore: analysis.matchScore,
    pontosFortes: analysis.pontosFortes,
    pontosFracos: analysis.pontosFracos,
    habilidadesAusentes: analysis.habilidadesAusentes,
    recomendacoes: analysis.recomendacoes,
    technologiesPresent: analysis.technologiesPresent,
    technologiesMissing: analysis.technologiesMissing,
    createdAt: analysis.createdAt,
  };
}
