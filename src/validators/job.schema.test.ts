import { describe, expect, it } from 'vitest';
import { createJobSchema, analyzeCompatibilitySchema } from '@/validators/job.schema';
import { analysisResponseSchema } from '@/validators/analysis-response.schema';
import { buildCompatibilityAnalysisUserPrompt } from '@/features/analysis/prompts/compatibility-analysis.prompt';

describe('job validators', () => {
  it('validates create job input', () => {
    const result = createJobSchema.safeParse({
      title: 'Senior Full Stack Engineer',
      company: 'StartupXYZ',
      description: 'Buscamos engenheiro sênior para liderar desenvolvimento de plataforma SaaS com foco em escalabilidade e arquitetura cloud-native.',
      requiredTechnologies: ['Node.js', 'React', 'AWS'],
      seniority: 'SENIOR',
      location: 'Remoto',
    });

    expect(result.success).toBe(true);
  });

  it('rejects short description', () => {
    const result = createJobSchema.safeParse({
      title: 'Dev',
      company: 'Co',
      description: 'Curta',
      requiredTechnologies: ['Node.js'],
      seniority: 'JUNIOR',
    });

    expect(result.success).toBe(false);
  });

  it('validates analyze compatibility input', () => {
    const result = analyzeCompatibilitySchema.safeParse({
      resumeId: '550e8400-e29b-41d4-a716-446655440000',
    });

    expect(result.success).toBe(true);
  });
});

describe('analysis response schema', () => {
  it('validates analysis response', () => {
    const result = analysisResponseSchema.safeParse({
      matchScore: 87,
      pontosFortes: ['Experiência com Node.js'],
      pontosFracos: ['Pouca experiência com K8s'],
      habilidadesAusentes: ['GraphQL'],
      recomendacoes: ['Estudar GraphQL'],
      technologiesPresent: ['Node.js', 'React'],
      technologiesMissing: ['GraphQL'],
    });

    expect(result.success).toBe(true);
  });
});

describe('compatibility analysis prompt', () => {
  it('builds user prompt with resume and job data', () => {
    const prompt = buildCompatibilityAnalysisUserPrompt(
      {
        name: 'Lucas Silva',
        email: 'lucas@email.com',
        skills: ['Node.js', 'React'],
        experiences: [
          {
            company: 'TechCorp',
            role: 'Pleno',
            startDate: '2022-01',
            endDate: null,
            description: 'APIs REST',
            technologies: ['Node.js'],
          },
        ],
        education: [],
        certifications: [],
      },
      {
        title: 'Senior Engineer',
        company: 'StartupXYZ',
        seniority: 'SENIOR',
        requiredTechnologies: ['Node.js', 'GraphQL'],
        description: 'Vaga para engenheiro sênior',
      },
    );

    expect(prompt).toContain('Lucas Silva');
    expect(prompt).toContain('Senior Engineer');
    expect(prompt).toContain('GraphQL');
  });
});
