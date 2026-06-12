import { z } from 'zod';

export const senioritySchema = z.enum(['JUNIOR', 'PLENO', 'SENIOR']);

export const createJobSchema = z.object({
  title: z.string().min(3, 'Cargo deve ter no mínimo 3 caracteres').max(200),
  company: z.string().min(2, 'Empresa deve ter no mínimo 2 caracteres').max(200),
  description: z
    .string()
    .min(100, 'Descrição deve ter no mínimo 100 caracteres')
    .max(10000),
  requiredTechnologies: z
    .array(z.string().min(1).max(50))
    .min(1, 'Informe ao menos uma tecnologia')
    .max(30),
  seniority: senioritySchema,
  location: z.string().max(200).optional(),
});

export const updateJobSchema = createJobSchema.partial();

export const analyzeCompatibilitySchema = z.object({
  resumeId: z.string().uuid(),
});

export type CreateJobInput = z.infer<typeof createJobSchema>;
export type UpdateJobInput = z.infer<typeof updateJobSchema>;
export type AnalyzeCompatibilityInput = z.infer<typeof analyzeCompatibilitySchema>;
