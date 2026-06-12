import { describe, expect, it } from 'vitest';
import {
  averageCriteriaScores,
  computeOverallScore,
  criteriaScoresSchema,
  feedbackResponseSchema,
} from '@/validators/feedback-response.schema';
import {
  answerEvaluatorSystemPrompt,
  buildAnswerEvaluatorUserPrompt,
} from '@/features/evaluation/prompts/answer-evaluator.prompt';

const sampleCriteria = {
  technicalAccuracy: 8,
  communicationClarity: 7.5,
  answerDepth: 7,
  reasoningOrganization: 8,
  demonstratedConfidence: 7.5,
};

describe('feedback response schema', () => {
  it('validates complete feedback response', () => {
    const result = feedbackResponseSchema.safeParse({
      overallScore: 7.8,
      criteriaScores: sampleCriteria,
      summary: 'Boa performance geral com domínio técnico sólido.',
      strengths: ['Excelente conhecimento de Node.js'],
      improvements: ['Aprofundar system design'],
      questionFeedbacks: [
        {
          questionId: 'aa0e8400-e29b-41d4-a716-446655440005',
          order: 1,
          score: 8.5,
          criteriaScores: sampleCriteria,
          positivePoints: ['Explicação clara'],
          improvementPoints: ['Mencionar libuv'],
          modelAnswer: 'O Event Loop usa libuv...',
        },
      ],
    });

    expect(result.success).toBe(true);
  });

  it('rejects criteria scores out of range', () => {
    const result = criteriaScoresSchema.safeParse({
      ...sampleCriteria,
      technicalAccuracy: 11,
    });

    expect(result.success).toBe(false);
  });
});

describe('feedback score helpers', () => {
  it('computes average criteria score', () => {
    expect(averageCriteriaScores(sampleCriteria)).toBe(7.6);
  });

  it('computes overall score from question feedbacks', () => {
    const overall = computeOverallScore([
      { score: 8, order: 1 } as never,
      { score: 6, order: 2 } as never,
    ]);

    expect(overall).toBe(7);
  });
});

describe('answer evaluator prompt', () => {
  it('includes evaluation criteria in system prompt', () => {
    expect(answerEvaluatorSystemPrompt).toContain('technicalAccuracy');
    expect(answerEvaluatorSystemPrompt).toContain('modelAnswer');
  });

  it('builds user prompt with questions and answers', () => {
    const prompt = buildAnswerEvaluatorUserPrompt({
      job: {
        title: 'Senior Engineer',
        company: 'TechCo',
        seniority: 'SENIOR',
      },
      resume: { name: 'João Silva' },
      sessionSeniority: 'SENIOR',
      questions: [
        {
          PK: 'SESSION#1',
          SK: 'QUESTION#001#q1',
          entityType: 'QUESTION',
          questionId: '550e8400-e29b-41d4-a716-446655440000',
          sessionId: '990e8400-e29b-41d4-a716-446655440004',
          order: 1,
          type: 'TECHNICAL',
          category: 'Node.js',
          difficulty: 'SENIOR',
          text: 'Explique o Event Loop do Node.js',
          suggestedTimeMinutes: 5,
          tags: ['nodejs'],
          createdAt: '2026-06-11T00:00:00.000Z',
        },
      ],
      answers: [
        {
          PK: 'SESSION#1',
          SK: 'ANSWER#001#a1',
          entityType: 'ANSWER',
          answerId: '660e8400-e29b-41d4-a716-446655440001',
          questionId: '550e8400-e29b-41d4-a716-446655440000',
          sessionId: '990e8400-e29b-41d4-a716-446655440004',
          order: 1,
          text: 'O Event Loop processa callbacks assíncronos...',
          wordCount: 10,
          timeSpentSeconds: 120,
          createdAt: '2026-06-11T00:00:00.000Z',
          updatedAt: '2026-06-11T00:00:00.000Z',
        },
      ],
    });

    expect(prompt).toContain('João Silva');
    expect(prompt).toContain('Event Loop');
    expect(prompt).toContain('550e8400-e29b-41d4-a716-446655440000');
  });
});
