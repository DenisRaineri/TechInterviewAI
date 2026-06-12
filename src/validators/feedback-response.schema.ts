import { z } from 'zod';

export const criteriaScoresSchema = z.object({
  technicalAccuracy: z.number().min(0).max(10),
  communicationClarity: z.number().min(0).max(10),
  answerDepth: z.number().min(0).max(10),
  reasoningOrganization: z.number().min(0).max(10),
  demonstratedConfidence: z.number().min(0).max(10),
});

export const questionFeedbackSchema = z.object({
  questionId: z.string().uuid(),
  order: z.number().int().min(1),
  score: z.number().min(0).max(10),
  criteriaScores: criteriaScoresSchema,
  positivePoints: z.array(z.string()).min(1),
  improvementPoints: z.array(z.string()).min(1),
  modelAnswer: z.string().optional(),
});

export const feedbackResponseSchema = z.object({
  overallScore: z.number().min(0).max(10),
  criteriaScores: criteriaScoresSchema,
  summary: z.string().min(10),
  strengths: z.array(z.string()).min(1),
  improvements: z.array(z.string()).min(1),
  questionFeedbacks: z.array(questionFeedbackSchema).min(1),
});

export type CriteriaScores = z.infer<typeof criteriaScoresSchema>;
export type QuestionFeedbackResponse = z.infer<typeof questionFeedbackSchema>;
export type FeedbackResponse = z.infer<typeof feedbackResponseSchema>;

export function averageCriteriaScores(scores: CriteriaScores): number {
  const values = Object.values(scores);
  const sum = values.reduce((total, value) => total + value, 0);
  return Math.round((sum / values.length) * 10) / 10;
}

export function computeOverallScore(questionFeedbacks: QuestionFeedbackResponse[]): number {
  if (questionFeedbacks.length === 0) return 0;

  const sum = questionFeedbacks.reduce((total, feedback) => total + feedback.score, 0);
  return Math.round((sum / questionFeedbacks.length) * 10) / 10;
}
