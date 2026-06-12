import { z } from 'zod';

export const questionTypeSchema = z.enum(['TECHNICAL', 'SYSTEM_DESIGN', 'BEHAVIORAL']);

export const generatedQuestionSchema = z.object({
  order: z.number().int().min(1),
  type: questionTypeSchema,
  category: z.string().min(1),
  difficulty: z.enum(['JUNIOR', 'PLENO', 'SENIOR']),
  text: z.string().min(20),
  suggestedTimeMinutes: z.number().int().min(1).max(30),
  tags: z.array(z.string()).default([]),
});

export const questionGeneratorResponseSchema = z.object({
  questions: z.array(generatedQuestionSchema).min(5).max(20),
});

export type GeneratedQuestion = z.infer<typeof generatedQuestionSchema>;
export type QuestionGeneratorResponse = z.infer<typeof questionGeneratorResponseSchema>;
