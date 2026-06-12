import { z } from 'zod';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export const uploadUrlSchema = z.object({
  fileName: z
    .string()
    .min(1)
    .max(255)
    .refine((name) => name.toLowerCase().endsWith('.pdf'), 'Apenas arquivos PDF são permitidos'),
  fileSizeBytes: z
    .number()
    .int()
    .positive()
    .max(MAX_FILE_SIZE, 'Arquivo excede o limite de 5MB'),
  mimeType: z.literal('application/pdf'),
});

export const processResumeSchema = z.object({
  resumeId: z.string().uuid(),
  s3Key: z.string().min(1),
  fileName: z.string().min(1).max(255),
});

export const experienceSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().nullable().optional(),
  description: z.string(),
  technologies: z.array(z.string()),
});

export const educationSchema = z.object({
  institution: z.string().min(1),
  degree: z.string().min(1),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
});

export const certificationSchema = z.object({
  name: z.string().min(1),
  issuer: z.string().min(1),
  date: z.string().min(1),
});

export const parsedResumeDataSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().nullable(),
  phone: z.string().nullable().optional(),
  summary: z.string().nullable().optional(),
  experiences: z.array(experienceSchema),
  education: z.array(educationSchema),
  skills: z.array(z.string()),
  certifications: z.array(certificationSchema),
});

export const updateResumeSchema = z.object({
  parsedData: parsedResumeDataSchema.partial().optional(),
});

export type UploadUrlInput = z.infer<typeof uploadUrlSchema>;
export type ProcessResumeInput = z.infer<typeof processResumeSchema>;
export type ParsedResumeDataInput = z.infer<typeof parsedResumeDataSchema>;
export type UpdateResumeInput = z.infer<typeof updateResumeSchema>;
