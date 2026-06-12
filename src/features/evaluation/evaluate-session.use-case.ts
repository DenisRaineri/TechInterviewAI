import { invokeClaude } from '@/services/bedrock.service';
import { interviewRepository } from '@/repositories/interview.repository';
import { jobRepository } from '@/repositories/job.repository';
import { resumeRepository } from '@/repositories/resume.repository';
import { userRepository } from '@/repositories/user.repository';
import {
  answerEvaluatorSystemPrompt,
  buildAnswerEvaluatorUserPrompt,
} from '@/features/evaluation/prompts/answer-evaluator.prompt';
import { parseAIResponse } from '@/utils/parse-ai-response';
import { logger } from '@/utils/logger';
import { DomainError } from '@/utils/domain-error';
import { Keys } from '@/lib/dynamodb-keys';
import {
  averageCriteriaScores,
  computeOverallScore,
  feedbackResponseSchema,
  type FeedbackResponse,
} from '@/validators/feedback-response.schema';
import type { Feedback } from '@/types/entities';

async function loadEvaluationData(userId: string, sessionId: string) {
  const session = await interviewRepository.findSessionById(userId, sessionId);
  if (!session) {
    throw new DomainError('Sessão não encontrada', 'NOT_FOUND', 404);
  }

  const [questions, answers, job, resume] = await Promise.all([
    interviewRepository.findQuestionsBySession(sessionId),
    interviewRepository.findAnswersBySession(sessionId),
    jobRepository.findById(userId, session.jobId),
    resumeRepository.findById(userId, session.resumeId),
  ]);

  if (!job) {
    throw new DomainError('Vaga não encontrada', 'NOT_FOUND', 404);
  }

  if (!resume?.parsedData) {
    throw new DomainError('Currículo não encontrado ou não processado', 'NOT_FOUND', 404);
  }

  if (answers.length < session.progress.totalQuestions) {
    throw new DomainError(
      'Sessão incompleta — faltam respostas para avaliar',
      'UNPROCESSABLE_ENTITY',
      422,
    );
  }

  return { session, questions, answers, job, resume };
}

function enrichQuestionFeedbacks(
  feedback: Feedback,
  questions: Awaited<ReturnType<typeof loadEvaluationData>>['questions'],
  answers: Awaited<ReturnType<typeof loadEvaluationData>>['answers'],
) {
  return feedback.questionFeedbacks.map((item) => {
    const question = questions.find((q) => q.questionId === item.questionId);
    const answer = answers.find((a) => a.questionId === item.questionId);

    return {
      ...item,
      questionText: question?.text ?? '',
      answerText: answer?.text ?? '',
    };
  });
}

export async function runEvaluationPipeline(userId: string, sessionId: string) {
  const { session, questions, answers, job, resume } = await loadEvaluationData(
    userId,
    sessionId,
  );

  if (session.status !== 'EVALUATING') {
    logger.warn('Skipping evaluation — session not in EVALUATING state', {
      action: 'evaluation.skip',
      userId,
      metadata: { sessionId, status: session.status },
    });
    return;
  }

  const previousFeedback = await interviewRepository.findFeedback(sessionId);

  const aiResponse = await invokeClaude({
    systemPrompt: answerEvaluatorSystemPrompt,
    userPrompt: buildAnswerEvaluatorUserPrompt({
      job,
      resume: resume.parsedData!,
      sessionSeniority: session.config.seniority,
      questions,
      answers,
    }),
    maxTokens: 8192,
    temperature: 0.2,
  });

  const parsed = parseAIResponse<FeedbackResponse>(aiResponse);
  const validated = feedbackResponseSchema.parse(parsed);

  const expectedQuestionIds = new Set(questions.map((question) => question.questionId));
  for (const feedback of validated.questionFeedbacks) {
    if (!expectedQuestionIds.has(feedback.questionId)) {
      throw new DomainError(
        'Avaliação retornou questionId inválido',
        'UNPROCESSABLE_ENTITY',
        422,
      );
    }
  }

  const overallScore = computeOverallScore(validated.questionFeedbacks);
  const criteriaScores = validated.criteriaScores;
  const now = new Date().toISOString();

  const feedback: Feedback = {
    PK: Keys.feedback.pk(sessionId),
    SK: Keys.feedback.sk(),
    entityType: 'FEEDBACK',
    sessionId,
    userId,
    overallScore,
    criteriaScores,
    summary: validated.summary,
    strengths: validated.strengths,
    improvements: validated.improvements,
    questionFeedbacks: validated.questionFeedbacks.map((item) => ({
      questionId: item.questionId,
      order: item.order,
      score: item.score,
      criteriaScores: item.criteriaScores,
      positivePoints: item.positivePoints,
      improvementPoints: item.improvementPoints,
      modelAnswer: item.modelAnswer,
    })),
    createdAt: now,
  };

  await interviewRepository.saveFeedback(feedback);

  await interviewRepository.updateSession(userId, sessionId, {
    status: 'COMPLETED',
    overallScore,
  });

  if (!previousFeedback) {
    await userRepository.incrementInterviewStats(userId, overallScore);
  }

  logger.info('Interview evaluation completed', {
    action: 'evaluation.complete',
    userId,
    metadata: {
      sessionId,
      overallScore,
      avgCriteria: averageCriteriaScores(criteriaScores),
    },
  });
}

export async function triggerEvaluationUseCase(userId: string, sessionId: string) {
  const session = await interviewRepository.findSessionById(userId, sessionId);
  if (!session) {
    throw new DomainError('Sessão não encontrada', 'NOT_FOUND', 404);
  }

  if (session.status === 'CREATED' || session.status === 'IN_PROGRESS') {
    throw new DomainError(
      'Finalize a sessão antes de avaliar',
      'UNPROCESSABLE_ENTITY',
      422,
    );
  }

  if (session.status === 'EVALUATING') {
    return {
      sessionId,
      status: 'EVALUATING' as const,
      message: 'Avaliação em andamento.',
    };
  }

  if (session.status === 'COMPLETED') {
    await interviewRepository.updateSession(userId, sessionId, {
      status: 'EVALUATING',
    });

    return {
      sessionId,
      status: 'EVALUATING' as const,
      message: 'Reavaliação iniciada.',
    };
  }

  throw new DomainError('Estado de sessão inválido para avaliação', 'UNPROCESSABLE_ENTITY', 422);
}

export async function getEvaluationResultUseCase(userId: string, sessionId: string) {
  const session = await interviewRepository.findSessionById(userId, sessionId);
  if (!session) {
    throw new DomainError('Sessão não encontrada', 'NOT_FOUND', 404);
  }

  if (session.status === 'EVALUATING') {
    return {
      sessionId,
      status: 'EVALUATING' as const,
      message: 'Avaliação em andamento. Tente novamente em alguns segundos.',
    };
  }

  if (session.status !== 'COMPLETED') {
    throw new DomainError(
      'Sessão ainda não foi avaliada',
      'UNPROCESSABLE_ENTITY',
      422,
    );
  }

  const feedback = await interviewRepository.findFeedback(sessionId);
  if (!feedback) {
    throw new DomainError('Feedback não encontrado', 'NOT_FOUND', 404);
  }

  const [questions, answers] = await Promise.all([
    interviewRepository.findQuestionsBySession(sessionId),
    interviewRepository.findAnswersBySession(sessionId),
  ]);

  return {
    sessionId,
    status: 'COMPLETED' as const,
    overallScore: feedback.overallScore,
    criteriaScores: feedback.criteriaScores,
    summary: feedback.summary,
    strengths: feedback.strengths,
    improvements: feedback.improvements,
    questionFeedbacks: enrichQuestionFeedbacks(feedback, questions, answers),
    completedAt: session.completedAt,
  };
}
