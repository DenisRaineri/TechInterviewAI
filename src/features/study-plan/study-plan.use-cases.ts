import { randomUUID } from 'crypto';
import { invokeClaude } from '@/services/bedrock.service';
import { analysisRepository } from '@/repositories/analysis.repository';
import { jobRepository } from '@/repositories/job.repository';
import { resumeRepository } from '@/repositories/resume.repository';
import {
  studyPlanRepository,
  toStudyPlanResponse,
} from '@/repositories/study-plan.repository';
import {
  buildStudyPlanSystemPrompt,
  buildStudyPlanUserPrompt,
} from '@/features/study-plan/prompts/study-plan-generator.prompt';
import { parseAIResponse } from '@/utils/parse-ai-response';
import { logger } from '@/utils/logger';
import { DomainError } from '@/utils/domain-error';
import {
  computeStudyPlanProgress,
  studyPlanResponseSchema,
  type CreateStudyPlanInput,
  type StudyPlanResponse,
} from '@/validators/study-plan.schema';
import type { StudyWeek } from '@/types/entities';

function normalizeWeeks(weeks: StudyPlanResponse['weeks']): StudyWeek[] {
  return weeks.map((week) => ({
    week: week.week,
    focus: week.focus,
    topics: week.topics.map((topic) => ({
      ...topic,
      resources: topic.resources ?? [],
      completed: false,
    })),
  }));
}

export async function generateStudyPlanUseCase(userId: string, input: CreateStudyPlanInput) {
  const analysis = await analysisRepository.findById(userId, input.analysisId);
  if (!analysis) {
    throw new DomainError('Análise não encontrada', 'NOT_FOUND', 404);
  }

  const [job, resume] = await Promise.all([
    jobRepository.findById(userId, analysis.jobId),
    resumeRepository.findById(userId, analysis.resumeId),
  ]);

  if (!job) {
    throw new DomainError('Vaga não encontrada', 'NOT_FOUND', 404);
  }

  if (!resume?.parsedData) {
    throw new DomainError('Currículo não encontrado ou não processado', 'NOT_FOUND', 404);
  }

  const aiResponse = await invokeClaude({
    systemPrompt: buildStudyPlanSystemPrompt(input.durationWeeks),
    userPrompt: buildStudyPlanUserPrompt(
      resume.parsedData,
      job,
      analysis,
      input.durationWeeks,
    ),
    maxTokens: 4096,
    temperature: 0.4,
  });

  const parsed = parseAIResponse<StudyPlanResponse>(aiResponse);
  const validated = studyPlanResponseSchema.parse(parsed);

  if (validated.durationWeeks !== input.durationWeeks) {
    throw new DomainError(
      'A IA retornou duração incorreta do plano. Tente novamente.',
      'UNPROCESSABLE_ENTITY',
      422,
    );
  }

  if (validated.weeks.length !== input.durationWeeks) {
    throw new DomainError(
      'A IA retornou quantidade incorreta de semanas. Tente novamente.',
      'UNPROCESSABLE_ENTITY',
      422,
    );
  }

  const weeks = normalizeWeeks(validated.weeks);
  const progress = computeStudyPlanProgress(weeks);
  const planId = randomUUID();

  await studyPlanRepository.archiveActivePlans(userId);

  const plan = await studyPlanRepository.create({
    planId,
    userId,
    analysisId: analysis.analysisId,
    jobId: analysis.jobId,
    durationWeeks: input.durationWeeks,
    weeks,
    progress,
  });

  logger.info('Study plan generated', {
    action: 'studyPlan.generate',
    userId,
    metadata: { planId, analysisId: input.analysisId, durationWeeks: input.durationWeeks },
  });

  return toStudyPlanResponse(plan);
}

export async function listStudyPlansUseCase(
  userId: string,
  status?: 'ACTIVE' | 'COMPLETED' | 'ARCHIVED',
) {
  const plans = await studyPlanRepository.findByUser(userId, status);
  return plans.map(toStudyPlanResponse);
}

export async function getStudyPlanUseCase(userId: string, planId: string) {
  const plan = await studyPlanRepository.findById(userId, planId);
  if (!plan) {
    throw new DomainError('Plano de estudos não encontrado', 'NOT_FOUND', 404);
  }

  return toStudyPlanResponse(plan);
}

export async function updateTopicUseCase(
  userId: string,
  planId: string,
  topicId: string,
  completed: boolean,
) {
  const plan = await studyPlanRepository.findById(userId, planId);
  if (!plan) {
    throw new DomainError('Plano de estudos não encontrado', 'NOT_FOUND', 404);
  }

  let topicFound = false;
  const weeks = plan.weeks.map((week) => ({
    ...week,
    topics: week.topics.map((topic) => {
      if (topic.id === topicId) {
        topicFound = true;
        return { ...topic, completed };
      }
      return topic;
    }),
  }));

  if (!topicFound) {
    throw new DomainError('Tópico não encontrado no plano', 'NOT_FOUND', 404);
  }

  const progress = computeStudyPlanProgress(weeks);
  const status =
    progress.percentComplete === 100 && plan.status === 'ACTIVE' ? 'COMPLETED' : plan.status;

  const updated = await studyPlanRepository.updatePlan(userId, planId, weeks, progress, status);

  logger.info('Study plan topic updated', {
    action: 'studyPlan.updateTopic',
    userId,
    metadata: { planId, topicId, completed, percentComplete: progress.percentComplete },
  });

  return toStudyPlanResponse(updated);
}
