import { describe, expect, it } from 'vitest';
import {
  computeStudyPlanProgress,
  createStudyPlanSchema,
  studyPlanResponseSchema,
} from '@/validators/study-plan.schema';
import {
  buildStudyPlanSystemPrompt,
  buildStudyPlanUserPrompt,
} from '@/features/study-plan/prompts/study-plan-generator.prompt';

describe('study plan validators', () => {
  it('validates create study plan input', () => {
    const result = createStudyPlanSchema.safeParse({
      analysisId: '880e8400-e29b-41d4-a716-446655440003',
      durationWeeks: 4,
    });

    expect(result.success).toBe(true);
  });

  it('validates study plan AI response', () => {
    const result = studyPlanResponseSchema.safeParse({
      durationWeeks: 4,
      weeks: Array.from({ length: 4 }, (_, index) => ({
        week: index + 1,
        focus: `Foco semana ${index + 1}`,
        topics: [
          {
            id: `topic-${index * 2 + 1}`,
            name: 'Tópico A',
            description: 'Descrição detalhada do tópico A para estudo',
            priority: 'HIGH',
            estimatedHours: 6,
            resources: [],
          },
          {
            id: `topic-${index * 2 + 2}`,
            name: 'Tópico B',
            description: 'Descrição detalhada do tópico B para estudo',
            priority: 'MEDIUM',
            estimatedHours: 4,
            resources: [],
          },
        ],
      })),
    });

    expect(result.success).toBe(true);
  });
});

describe('study plan progress', () => {
  it('computes progress percentage', () => {
    const progress = computeStudyPlanProgress([
      {
        week: 1,
        focus: 'Semana 1',
        topics: [
          {
            id: 't1',
            name: 'A',
            description: 'Desc A',
            priority: 'HIGH',
            estimatedHours: 4,
            resources: [],
            completed: true,
          },
          {
            id: 't2',
            name: 'B',
            description: 'Desc B',
            priority: 'LOW',
            estimatedHours: 2,
            resources: [],
            completed: false,
          },
        ],
      },
    ]);

    expect(progress.totalTopics).toBe(2);
    expect(progress.completedTopics).toBe(1);
    expect(progress.percentComplete).toBe(50);
  });
});

describe('study plan prompt', () => {
  it('builds system prompt with duration', () => {
    const prompt = buildStudyPlanSystemPrompt(4);
    expect(prompt).toContain('4 semanas');
  });

  it('builds user prompt with analysis data', () => {
    const prompt = buildStudyPlanUserPrompt(
      {
        name: 'Maria',
        email: 'maria@email.com',
        skills: ['React', 'Node.js'],
        experiences: [],
        education: [],
        certifications: [],
      },
      {
        title: 'Frontend Engineer',
        company: 'TechCo',
        seniority: 'PLENO',
        requiredTechnologies: ['React', 'TypeScript'],
      },
      {
        matchScore: 72,
        pontosFortes: ['React'],
        pontosFracos: ['System Design'],
        habilidadesAusentes: ['GraphQL'],
        recomendacoes: ['Estudar GraphQL'],
      },
      4,
    );

    expect(prompt).toContain('Maria');
    expect(prompt).toContain('GraphQL');
    expect(prompt).toContain('72%');
  });
});
