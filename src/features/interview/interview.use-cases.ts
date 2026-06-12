import { randomUUID } from 'crypto';
import { invokeClaude } from '@/services/bedrock.service';
import { analysisRepository } from '@/repositories/analysis.repository';
import {
  buildProgress,
  countWords,
  interviewRepository,
  toQuestionPublic,
  toSessionSummary,
} from '@/repositories/interview.repository';
import { jobRepository } from '@/repositories/job.repository';
import { resumeRepository } from '@/repositories/resume.repository';
import {
  buildQuestionGeneratorSystemPrompt,
  buildQuestionGeneratorUserPrompt,
} from '@/features/interview/prompts/question-generator.prompt';
import { parseAIResponse } from '@/utils/parse-ai-response';
import { logger } from '@/utils/logger';
import { DomainError } from '@/utils/domain-error';
import { Keys } from '@/lib/dynamodb-keys';
import type {
  CreateSessionInput,
  GenerateQuestionsInput,
  SessionConfigInput,
  SubmitAnswerInput,
} from '@/validators/interview.schema';
import { resolveDistribution } from '@/validators/interview.schema';
import {
  questionGeneratorResponseSchema,
  type GeneratedQuestion,
} from '@/validators/question-response.schema';
import type { InterviewSession, Question, SessionStatus } from '@/types/entities';

async function loadInterviewContext(userId: string, jobId: string, resumeId: string) {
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

  return { job, resume };
}

async function generateQuestionsFromAI(
  userId: string,
  jobId: string,
  resumeId: string,
  config: SessionConfigInput,
): Promise<GeneratedQuestion[]> {
  const { job, resume } = await loadInterviewContext(userId, jobId, resumeId);
  const distribution = resolveDistribution(config);

  const promptConfig = {
    seniority: config.seniority,
    questionCount: config.questionCount,
    types: config.types,
    distribution,
  };

  const aiResponse = await invokeClaude({
    systemPrompt: buildQuestionGeneratorSystemPrompt(promptConfig),
    userPrompt: buildQuestionGeneratorUserPrompt(resume.parsedData!, job, promptConfig),
    maxTokens: 4096,
    temperature: 0.5,
  });

  const parsed = parseAIResponse<{ questions: GeneratedQuestion[] }>(aiResponse);
  const validated = questionGeneratorResponseSchema.parse(parsed);

  if (validated.questions.length !== config.questionCount) {
    throw new DomainError(
      'A IA retornou quantidade incorreta de perguntas. Tente novamente.',
      'UNPROCESSABLE_ENTITY',
      422,
    );
  }

  logger.info('Questions generated', {
    action: 'interview.generateQuestions',
    userId,
    metadata: { jobId, resumeId, count: validated.questions.length },
  });

  return validated.questions.sort((a, b) => a.order - b.order);
}

function mapQuestionsToEntities(sessionId: string, generated: GeneratedQuestion[]): Question[] {
  const now = new Date().toISOString();

  return generated.map((item) => {
    const questionId = randomUUID();
    return {
      PK: Keys.question.pk(sessionId),
      SK: Keys.question.sk(item.order, questionId),
      entityType: 'QUESTION' as const,
      questionId,
      sessionId,
      order: item.order,
      type: item.type,
      category: item.category,
      difficulty: item.difficulty,
      text: item.text,
      suggestedTimeMinutes: item.suggestedTimeMinutes,
      tags: item.tags,
      createdAt: now,
    };
  });
}

export async function generateQuestionsUseCase(userId: string, input: GenerateQuestionsInput) {
  const questions = await generateQuestionsFromAI(
    userId,
    input.jobId,
    input.resumeId,
    input.config,
  );

  return {
    questions: questions.map((question) => ({
      questionId: randomUUID(),
      order: question.order,
      type: question.type,
      category: question.category,
      difficulty: question.difficulty,
      text: question.text,
      suggestedTimeMinutes: question.suggestedTimeMinutes,
      tags: question.tags,
    })),
    totalQuestions: questions.length,
  };
}

export async function createSessionUseCase(userId: string, input: CreateSessionInput) {
  await loadInterviewContext(userId, input.jobId, input.resumeId);

  if (input.analysisId) {
    const analysis = await analysisRepository.findById(userId, input.analysisId);
    if (!analysis || analysis.jobId !== input.jobId) {
      throw new DomainError('Análise não encontrada', 'NOT_FOUND', 404);
    }
  }

  const generated = await generateQuestionsFromAI(
    userId,
    input.jobId,
    input.resumeId,
    input.config,
  );

  const sessionId = randomUUID();
  const now = new Date().toISOString();
  const questions = mapQuestionsToEntities(sessionId, generated);

  const session: InterviewSession = {
    PK: Keys.session.pk(userId),
    SK: Keys.session.sk(sessionId),
    GSI2PK: Keys.session.gsi2pk(userId),
    GSI2SK: Keys.session.gsi2sk(now, sessionId),
    entityType: 'SESSION',
    sessionId,
    userId,
    jobId: input.jobId,
    resumeId: input.resumeId,
    analysisId: input.analysisId,
    status: 'CREATED',
    config: {
      seniority: input.config.seniority,
      questionCount: input.config.questionCount,
      types: input.config.types,
      distribution: resolveDistribution(input.config),
      durationMinutes: input.config.durationMinutes,
    },
    progress: buildProgress(questions.length, 0),
    createdAt: now,
    updatedAt: now,
  };

  await interviewRepository.createSessionWithQuestions({ session, questions });

  logger.info('Interview session created', {
    action: 'interview.createSession',
    userId,
    metadata: { sessionId, jobId: input.jobId, questionCount: questions.length },
  });

  const firstQuestion = questions[0];

  return {
    sessionId,
    status: session.status,
    config: session.config,
    progress: session.progress,
    firstQuestion: firstQuestion ? toQuestionPublic(firstQuestion) : null,
    createdAt: session.createdAt,
  };
}

export async function listSessionsUseCase(
  userId: string,
  options: { limit?: number; status?: SessionStatus; nextToken?: string } = {},
) {
  const { sessions, nextToken } = await interviewRepository.listSessions(userId, options);

  const summaries = await Promise.all(
    sessions.map(async (session) => {
      const job = await jobRepository.findById(userId, session.jobId);
      return {
        ...toSessionSummary(session),
        job: job
          ? { title: job.title, company: job.company }
          : undefined,
      };
    }),
  );

  return { sessions: summaries, nextToken };
}

async function getSessionOrThrow(userId: string, sessionId: string) {
  const session = await interviewRepository.findSessionById(userId, sessionId);
  if (!session) {
    throw new DomainError('Sessão não encontrada', 'NOT_FOUND', 404);
  }
  return session;
}

export async function getSessionUseCase(userId: string, sessionId: string) {
  const session = await getSessionOrThrow(userId, sessionId);
  const [questions, job, answers] = await Promise.all([
    interviewRepository.findQuestionsBySession(sessionId),
    jobRepository.findById(userId, session.jobId),
    interviewRepository.findAnswersBySession(sessionId),
  ]);

  const allAnswered = session.progress.answeredQuestions >= session.progress.totalQuestions;
  const currentQuestion =
    allAnswered || session.status === 'EVALUATING' || session.status === 'COMPLETED'
      ? null
      : (questions[session.progress.currentQuestionIndex] ?? null);
  const currentAnswer = currentQuestion
    ? answers.find((answer) => answer.questionId === currentQuestion.questionId)
    : undefined;

  return {
    sessionId: session.sessionId,
    status: session.status,
    config: session.config,
    progress: session.progress,
    currentQuestion: currentQuestion ? toQuestionPublic(currentQuestion) : null,
    currentAnswer: currentAnswer
      ? {
          answerId: currentAnswer.answerId,
          text: currentAnswer.text,
          timeSpentSeconds: currentAnswer.timeSpentSeconds,
        }
      : null,
    job: job ? { title: job.title, company: job.company } : null,
    createdAt: session.createdAt,
    startedAt: session.startedAt,
    completedAt: session.completedAt,
  };
}

export async function getSessionQuestionsUseCase(userId: string, sessionId: string) {
  await getSessionOrThrow(userId, sessionId);

  const [questions, answers] = await Promise.all([
    interviewRepository.findQuestionsBySession(sessionId),
    interviewRepository.findAnswersBySession(sessionId),
  ]);

  return questions.map((question) => {
    const answer = answers.find((item) => item.questionId === question.questionId);
    return {
      ...toQuestionPublic(question),
      answer: answer
        ? {
            answerId: answer.answerId,
            text: answer.text,
            wordCount: answer.wordCount,
            timeSpentSeconds: answer.timeSpentSeconds,
            updatedAt: answer.updatedAt,
          }
        : null,
    };
  });
}

export async function submitAnswerUseCase(
  userId: string,
  sessionId: string,
  input: SubmitAnswerInput,
) {
  const session = await getSessionOrThrow(userId, sessionId);

  if (session.status === 'EVALUATING' || session.status === 'COMPLETED') {
    throw new DomainError('Sessão já foi finalizada', 'CONFLICT', 409);
  }

  const question = await interviewRepository.findQuestionById(sessionId, input.questionId);
  if (!question) {
    throw new DomainError('Pergunta não pertence à sessão', 'NOT_FOUND', 404);
  }

  const existingAnswer = await interviewRepository.findAnswerByQuestionId(
    sessionId,
    input.questionId,
  );
  const now = new Date().toISOString();
  const answerId = existingAnswer?.answerId ?? randomUUID();

  const answer = {
    PK: Keys.answer.pk(sessionId),
    SK: Keys.answer.sk(question.order, answerId),
    entityType: 'ANSWER' as const,
    answerId,
    questionId: input.questionId,
    sessionId,
    order: question.order,
    text: input.text,
    wordCount: countWords(input.text),
    timeSpentSeconds: input.timeSpentSeconds,
    createdAt: existingAnswer?.createdAt ?? now,
    updatedAt: now,
  };

  await interviewRepository.saveAnswer(answer);

  if (input.isDraft) {
    const updates: Partial<InterviewSession> = {};
    if (session.status === 'CREATED') {
      updates.status = 'IN_PROGRESS';
      updates.startedAt = now;
    }
    if (Object.keys(updates).length > 0) {
      await interviewRepository.updateSession(userId, sessionId, updates);
    }

    return {
      answerId,
      progress: session.progress,
      nextQuestion: null,
      isLastQuestion: false,
      savedAsDraft: true,
    };
  }

  const alreadyCounted = question.order <= session.progress.answeredQuestions;
  let answeredQuestions = session.progress.answeredQuestions;

  if (!alreadyCounted) {
    answeredQuestions = question.order;
  }

  const progress = buildProgress(session.progress.totalQuestions, answeredQuestions);
  await interviewRepository.updateSession(userId, sessionId, {
    status: 'IN_PROGRESS',
    progress,
    startedAt: session.startedAt ?? now,
  });

  const questions = await interviewRepository.findQuestionsBySession(sessionId);
  const isLastQuestion = answeredQuestions >= session.progress.totalQuestions;
  const nextQuestion =
    !isLastQuestion && questions[answeredQuestions]
      ? toQuestionPublic(questions[answeredQuestions])
      : null;

  logger.info('Answer submitted', {
    action: 'interview.submitAnswer',
    userId,
    metadata: { sessionId, questionId: input.questionId, answeredQuestions },
  });

  return {
    answerId,
    progress,
    nextQuestion,
    isLastQuestion,
    savedAsDraft: false,
  };
}

export async function completeSessionUseCase(userId: string, sessionId: string) {
  const session = await getSessionOrThrow(userId, sessionId);

  if (session.status === 'EVALUATING' || session.status === 'COMPLETED') {
    throw new DomainError('Sessão já foi finalizada', 'CONFLICT', 409);
  }

  if (session.progress.answeredQuestions < session.progress.totalQuestions) {
    throw new DomainError(
      'Responda todas as perguntas antes de finalizar a sessão',
      'UNPROCESSABLE_ENTITY',
      422,
    );
  }

  const now = new Date().toISOString();
  await interviewRepository.updateSession(userId, sessionId, {
    status: 'EVALUATING',
    completedAt: now,
  });

  logger.info('Interview session completed', {
    action: 'interview.completeSession',
    userId,
    metadata: { sessionId },
  });

  return {
    sessionId,
    status: 'EVALUATING' as const,
    message: 'Avaliação em andamento. Consulte GET /api/interview/:id/result.',
  };
}
