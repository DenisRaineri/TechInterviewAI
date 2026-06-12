import { z } from 'zod';
import { questionTypeSchema } from '@/validators/question-response.schema';

const senioritySchema = z.enum(['JUNIOR', 'PLENO', 'SENIOR']);

const distributionSchema = z
  .object({
    TECHNICAL: z.number().int().min(0).optional(),
    SYSTEM_DESIGN: z.number().int().min(0).optional(),
    BEHAVIORAL: z.number().int().min(0).optional(),
  })
  .optional();

export const sessionConfigSchema = z
  .object({
    seniority: senioritySchema,
    questionCount: z.number().int().min(5).max(20),
    types: z.array(questionTypeSchema).min(1),
    distribution: distributionSchema,
    durationMinutes: z.number().int().min(15).max(120).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.distribution) {
      const sum =
        (data.distribution.TECHNICAL ?? 0) +
        (data.distribution.SYSTEM_DESIGN ?? 0) +
        (data.distribution.BEHAVIORAL ?? 0);

      if (sum !== data.questionCount) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'A soma da distribuição deve igualar questionCount',
          path: ['distribution'],
        });
      }
    }
  });

export const generateQuestionsSchema = z.object({
  jobId: z.string().uuid(),
  resumeId: z.string().uuid(),
  config: sessionConfigSchema,
});

export const createSessionSchema = z.object({
  jobId: z.string().uuid(),
  resumeId: z.string().uuid(),
  analysisId: z.string().uuid().optional(),
  config: sessionConfigSchema,
});

export const submitAnswerSchema = z
  .object({
    questionId: z.string().uuid(),
    text: z.string(),
    timeSpentSeconds: z.number().int().min(0).optional(),
    isDraft: z.boolean().optional().default(false),
  })
  .superRefine((data, ctx) => {
    const minLength = data.isDraft ? 1 : 10;
    if (data.text.length < minLength) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: data.isDraft
          ? 'Resposta não pode estar vazia'
          : 'Resposta deve ter no mínimo 10 caracteres',
        path: ['text'],
      });
    }
    if (data.text.length > 10000) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Resposta deve ter no máximo 10000 caracteres',
        path: ['text'],
      });
    }
  });

export const listSessionsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
  status: z.enum(['CREATED', 'IN_PROGRESS', 'EVALUATING', 'COMPLETED', 'ABANDONED']).optional(),
  nextToken: z.string().optional(),
});

export type SessionConfigInput = z.infer<typeof sessionConfigSchema>;
export type GenerateQuestionsInput = z.infer<typeof generateQuestionsSchema>;
export type CreateSessionInput = z.infer<typeof createSessionSchema>;
export type SubmitAnswerInput = z.infer<typeof submitAnswerSchema>;

export function buildDefaultDistribution(
  types: z.infer<typeof questionTypeSchema>[],
  questionCount: number,
): Record<z.infer<typeof questionTypeSchema>, number> {
  const distribution = {
    TECHNICAL: 0,
    SYSTEM_DESIGN: 0,
    BEHAVIORAL: 0,
  };

  for (let i = 0; i < questionCount; i++) {
    distribution[types[i % types.length]]++;
  }

  return distribution;
}

export function resolveDistribution(config: SessionConfigInput) {
  if (config.distribution) {
    return {
      TECHNICAL: config.distribution.TECHNICAL ?? 0,
      SYSTEM_DESIGN: config.distribution.SYSTEM_DESIGN ?? 0,
      BEHAVIORAL: config.distribution.BEHAVIORAL ?? 0,
    };
  }

  return buildDefaultDistribution(config.types, config.questionCount);
}
