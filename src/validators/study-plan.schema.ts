import { z } from 'zod';

export const prioritySchema = z.enum(['HIGH', 'MEDIUM', 'LOW']);
export const studyResourceTypeSchema = z.enum([
  'DOCUMENTATION',
  'VIDEO',
  'ARTICLE',
  'COURSE',
  'BOOK',
]);

export const studyResourceSchema = z.object({
  type: studyResourceTypeSchema,
  title: z.string().min(1),
  url: z.string().url(),
});

export const studyTopicSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(5),
  priority: prioritySchema,
  estimatedHours: z.number().int().min(1).max(40),
  resources: z.array(studyResourceSchema).default([]),
  completed: z.boolean().default(false),
});

export const studyWeekSchema = z.object({
  week: z.number().int().min(1),
  focus: z.string().min(3),
  topics: z.array(studyTopicSchema).min(2).max(4),
});

export const studyPlanResponseSchema = z.object({
  durationWeeks: z.number().int().min(1).max(12),
  weeks: z.array(studyWeekSchema).min(1),
});

export const createStudyPlanSchema = z.object({
  analysisId: z.string().uuid(),
  durationWeeks: z.number().int().min(1).max(12).default(4),
});

export const listStudyPlansQuerySchema = z.object({
  status: z.enum(['ACTIVE', 'COMPLETED', 'ARCHIVED']).optional(),
});

export const updateTopicSchema = z.object({
  completed: z.boolean(),
});

export type StudyPlanResponse = z.infer<typeof studyPlanResponseSchema>;
export type CreateStudyPlanInput = z.infer<typeof createStudyPlanSchema>;

export function computeStudyPlanProgress(weeks: z.infer<typeof studyWeekSchema>[]) {
  let totalTopics = 0;
  let completedTopics = 0;

  for (const week of weeks) {
    for (const topic of week.topics) {
      totalTopics++;
      if (topic.completed) completedTopics++;
    }
  }

  return {
    totalTopics,
    completedTopics,
    percentComplete:
      totalTopics > 0 ? Math.round((completedTopics / totalTopics) * 100) : 0,
  };
}
