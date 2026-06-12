import { randomUUID } from 'crypto';
import { invokeClaude } from '@/services/bedrock.service';
import { analysisRepository, toAnalysisResponse } from '@/repositories/analysis.repository';
import { jobRepository } from '@/repositories/job.repository';
import { resumeRepository } from '@/repositories/resume.repository';
import {
  buildCompatibilityAnalysisUserPrompt,
  compatibilityAnalysisSystemPrompt,
} from '@/features/analysis/prompts/compatibility-analysis.prompt';
import { parseAIResponse } from '@/utils/parse-ai-response';
import { logger } from '@/utils/logger';
import { DomainError } from '@/utils/domain-error';
import { analysisResponseSchema } from '@/validators/analysis-response.schema';
import type { AnalysisResponse } from '@/validators/analysis-response.schema';

export async function analyzeCompatibilityUseCase(
  userId: string,
  jobId: string,
  resumeId: string,
) {
  const job = await jobRepository.findById(userId, jobId);
  if (!job || !job.isActive) {
    throw new DomainError('Vaga não encontrada', 'NOT_FOUND', 404);
  }

  const resume = await resumeRepository.findById(userId, resumeId);
  if (!resume || !resume.isActive) {
    throw new DomainError('Currículo não encontrado', 'NOT_FOUND', 404);
  }

  if (resume.status !== 'PARSED' || !resume.parsedData) {
    throw new DomainError(
      'Currículo ainda não foi processado. Aguarde o parsing ou faça upload novamente.',
      'UNPROCESSABLE_ENTITY',
      422,
    );
  }

  const aiResponse = await invokeClaude({
    systemPrompt: compatibilityAnalysisSystemPrompt,
    userPrompt: buildCompatibilityAnalysisUserPrompt(resume.parsedData, job),
    maxTokens: 2048,
    temperature: 0.3,
  });

  const parsed = parseAIResponse<AnalysisResponse>(aiResponse);
  const validated = analysisResponseSchema.parse(parsed);

  const analysisId = randomUUID();
  const analysis = await analysisRepository.create({
    analysisId,
    userId,
    resumeId,
    jobId,
    ...validated,
  });

  logger.info('Compatibility analysis completed', {
    action: 'analysis.compatibility',
    userId,
    metadata: { jobId, resumeId, analysisId, matchScore: validated.matchScore },
  });

  return toAnalysisResponse(analysis);
}

export async function listAnalysesUseCase(userId: string, jobId: string) {
  const job = await jobRepository.findById(userId, jobId);
  if (!job) {
    throw new DomainError('Vaga não encontrada', 'NOT_FOUND', 404);
  }

  const analyses = await analysisRepository.findByJob(userId, jobId);
  return analyses.map(toAnalysisResponse);
}

export async function getAnalysisUseCase(userId: string, jobId: string, analysisId: string) {
  const analysis = await analysisRepository.findById(userId, analysisId);

  if (!analysis || analysis.jobId !== jobId) {
    throw new DomainError('Análise não encontrada', 'NOT_FOUND', 404);
  }

  return toAnalysisResponse(analysis);
}
