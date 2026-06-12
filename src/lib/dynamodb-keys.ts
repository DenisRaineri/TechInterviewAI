export const Keys = {
  user: {
    pk: (userId: string) => `USER#${userId}`,
    sk: () => 'PROFILE' as const,
  },
  resume: {
    pk: (userId: string) => `USER#${userId}`,
    sk: (resumeId: string) => `RESUME#${resumeId}`,
    gsi1pk: (resumeId: string) => `RESUME#${resumeId}`,
    gsi1sk: (userId: string) => `USER#${userId}`,
  },
  job: {
    pk: (userId: string) => `USER#${userId}`,
    sk: (jobId: string) => `JOB#${jobId}`,
    gsi1pk: (jobId: string) => `JOB#${jobId}`,
    gsi1sk: (userId: string) => `USER#${userId}`,
  },
  analysis: {
    pk: (userId: string) => `USER#${userId}`,
    sk: (analysisId: string) => `ANALYSIS#${analysisId}`,
    gsi1pk: (jobId: string) => `JOB#${jobId}`,
    gsi1sk: (analysisId: string) => `ANALYSIS#${analysisId}`,
  },
  session: {
    pk: (userId: string) => `USER#${userId}`,
    sk: (sessionId: string) => `SESSION#${sessionId}`,
    gsi2pk: (userId: string) => `USER#${userId}`,
    gsi2sk: (createdAt: string, sessionId: string) => `SESSION#${createdAt}#${sessionId}`,
  },
  question: {
    pk: (sessionId: string) => `SESSION#${sessionId}`,
    sk: (order: number, questionId: string) =>
      `QUESTION#${String(order).padStart(3, '0')}#${questionId}`,
  },
  answer: {
    pk: (sessionId: string) => `SESSION#${sessionId}`,
    sk: (order: number, answerId: string) =>
      `ANSWER#${String(order).padStart(3, '0')}#${answerId}`,
  },
  feedback: {
    pk: (sessionId: string) => `SESSION#${sessionId}`,
    sk: () => 'FEEDBACK' as const,
  },
  studyPlan: {
    pk: (userId: string) => `USER#${userId}`,
    sk: (planId: string) => `STUDYPLAN#${planId}`,
  },
} as const;
