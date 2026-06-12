import { describe, expect, it } from 'vitest';
import {
  buildDefaultDistribution,
  createSessionSchema,
  generateQuestionsSchema,
  resolveDistribution,
  submitAnswerSchema,
} from '@/validators/interview.schema';
import { questionGeneratorResponseSchema } from '@/validators/question-response.schema';
import {
  buildQuestionGeneratorSystemPrompt,
  buildQuestionGeneratorUserPrompt,
} from '@/features/interview/prompts/question-generator.prompt';
import { buildProgress, countWords } from '@/repositories/interview.repository';

describe('interview validators', () => {
  it('validates generate questions input', () => {
    const result = generateQuestionsSchema.safeParse({
      jobId: '550e8400-e29b-41d4-a716-446655440000',
      resumeId: '660e8400-e29b-41d4-a716-446655440001',
      config: {
        seniority: 'SENIOR',
        questionCount: 10,
        types: ['TECHNICAL', 'SYSTEM_DESIGN', 'BEHAVIORAL'],
      },
    });

    expect(result.success).toBe(true);
  });

  it('rejects invalid distribution sum', () => {
    const result = createSessionSchema.safeParse({
      jobId: '550e8400-e29b-41d4-a716-446655440000',
      resumeId: '660e8400-e29b-41d4-a716-446655440001',
      config: {
        seniority: 'PLENO',
        questionCount: 10,
        types: ['TECHNICAL', 'BEHAVIORAL'],
        distribution: { TECHNICAL: 5, BEHAVIORAL: 3 },
      },
    });

    expect(result.success).toBe(false);
  });

  it('validates submit answer with minimum length', () => {
    const result = submitAnswerSchema.safeParse({
      questionId: 'aa0e8400-e29b-41d4-a716-446655440005',
      text: 'Curta',
    });

    expect(result.success).toBe(false);
  });

  it('allows draft answers with short text', () => {
    const result = submitAnswerSchema.safeParse({
      questionId: 'aa0e8400-e29b-41d4-a716-446655440005',
      text: 'Rascunho',
      isDraft: true,
    });

    expect(result.success).toBe(true);
  });
});

describe('distribution helpers', () => {
  it('builds default distribution evenly', () => {
    const distribution = buildDefaultDistribution(['TECHNICAL', 'BEHAVIORAL'], 5);
    expect(distribution.TECHNICAL + distribution.BEHAVIORAL).toBe(5);
  });

  it('resolves explicit distribution', () => {
    const distribution = resolveDistribution({
      seniority: 'SENIOR',
      questionCount: 10,
      types: ['TECHNICAL', 'BEHAVIORAL'],
      distribution: { TECHNICAL: 6, BEHAVIORAL: 4 },
    });

    expect(distribution.TECHNICAL).toBe(6);
    expect(distribution.BEHAVIORAL).toBe(4);
  });
});

describe('question generator prompt', () => {
  it('builds system prompt with config', () => {
    const prompt = buildQuestionGeneratorSystemPrompt({
      seniority: 'SENIOR',
      questionCount: 10,
      types: ['TECHNICAL', 'BEHAVIORAL'],
      distribution: { TECHNICAL: 6, SYSTEM_DESIGN: 0, BEHAVIORAL: 4 },
    });

    expect(prompt).toContain('10');
    expect(prompt).toContain('TECHNICAL: 6');
  });

  it('builds user prompt with resume and job', () => {
    const prompt = buildQuestionGeneratorUserPrompt(
      {
        name: 'Ana Costa',
        email: 'ana@email.com',
        skills: ['TypeScript', 'React'],
        experiences: [],
        education: [],
        certifications: [],
      },
      {
        title: 'Frontend Engineer',
        company: 'TechCo',
        seniority: 'PLENO',
        requiredTechnologies: ['React', 'TypeScript'],
        description: 'Vaga para frontend pleno',
      },
      {
        seniority: 'PLENO',
        questionCount: 5,
        types: ['TECHNICAL'],
        distribution: { TECHNICAL: 5, SYSTEM_DESIGN: 0, BEHAVIORAL: 0 },
      },
    );

    expect(prompt).toContain('Ana Costa');
    expect(prompt).toContain('Frontend Engineer');
  });
});

describe('question generator response schema', () => {
  it('validates AI response shape', () => {
    const result = questionGeneratorResponseSchema.safeParse({
      questions: Array.from({ length: 5 }, (_, index) => ({
        order: index + 1,
        type: 'TECHNICAL',
        category: 'Node.js',
        difficulty: 'SENIOR',
        text: 'Explique como funciona o Event Loop do Node.js em detalhes.',
        suggestedTimeMinutes: 5,
        tags: ['nodejs'],
      })),
    });

    expect(result.success).toBe(true);
  });
});

describe('interview repository helpers', () => {
  it('counts words correctly', () => {
    expect(countWords('uma duas três')).toBe(3);
  });

  it('builds session progress', () => {
    expect(buildProgress(10, 3)).toEqual({
      totalQuestions: 10,
      answeredQuestions: 3,
      currentQuestionIndex: 3,
    });
  });
});
