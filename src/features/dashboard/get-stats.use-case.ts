import { interviewRepository } from '@/repositories/interview.repository';
import { jobRepository } from '@/repositories/job.repository';
import { studyPlanRepository } from '@/repositories/study-plan.repository';
import { userRepository } from '@/repositories/user.repository';
import type { QuestionType } from '@/types/entities';

const typeLabels: Record<QuestionType, string> = {
  TECHNICAL: 'Técnico',
  SYSTEM_DESIGN: 'System Design',
  BEHAVIORAL: 'Comportamental',
};

interface SkillAggregate {
  totalScore: number;
  count: number;
}

function aggregateSkills(
  entries: { skill: string; score: number }[],
): { skill: string; averageScore: number; count: number }[] {
  const map = new Map<string, SkillAggregate>();

  for (const entry of entries) {
    const current = map.get(entry.skill) ?? { totalScore: 0, count: 0 };
    map.set(entry.skill, {
      totalScore: current.totalScore + entry.score,
      count: current.count + 1,
    });
  }

  return Array.from(map.entries())
    .map(([skill, data]) => ({
      skill,
      averageScore: Math.round((data.totalScore / data.count) * 10) / 10,
      count: data.count,
    }))
    .sort((a, b) => b.averageScore - a.averageScore);
}

export async function getDashboardStatsUseCase(userId: string) {
  const [user, sessionsResult, activePlan] = await Promise.all([
    userRepository.findById(userId),
    interviewRepository.listSessions(userId, { limit: 50 }),
    studyPlanRepository.findActivePlan(userId),
  ]);

  const completedSessions = sessionsResult.sessions.filter(
    (session) => session.status === 'COMPLETED' && session.overallScore !== undefined,
  );

  const recentSessions = await Promise.all(
    completedSessions.slice(0, 5).map(async (session) => {
      const job = await jobRepository.findById(userId, session.jobId);
      return {
        sessionId: session.sessionId,
        jobTitle: job?.title ?? 'Vaga',
        company: job?.company ?? '',
        overallScore: session.overallScore ?? 0,
        completedAt: session.completedAt ?? session.updatedAt,
      };
    }),
  );

  const scoreByDate = new Map<string, { total: number; count: number }>();

  for (const session of completedSessions) {
    const date = (session.completedAt ?? session.updatedAt).slice(0, 10);
    const current = scoreByDate.get(date) ?? { total: 0, count: 0 };
    scoreByDate.set(date, {
      total: current.total + (session.overallScore ?? 0),
      count: current.count + 1,
    });
  }

  const scoreTrend = Array.from(scoreByDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-10)
    .map(([date, data]) => ({
      date,
      score: Math.round((data.total / data.count) * 10) / 10,
    }));

  const skillEntries: { skill: string; score: number }[] = [];

  for (const session of completedSessions.slice(0, 20)) {
    const feedback = await interviewRepository.findFeedback(session.sessionId);
    if (!feedback) continue;

    const questions = await interviewRepository.findQuestionsBySession(session.sessionId);

    for (const qf of feedback.questionFeedbacks) {
      const question = questions.find((item) => item.questionId === qf.questionId);
      const skill = question?.category || (question ? typeLabels[question.type] : 'Geral');
      skillEntries.push({ skill, score: qf.score });
    }
  }

  const aggregated = aggregateSkills(skillEntries);
  const topStrengths = aggregated.slice(0, 5);
  const topWeaknesses = [...aggregated].sort((a, b) => a.averageScore - b.averageScore).slice(0, 5);

  return {
    totalInterviews: user?.stats.totalInterviews ?? completedSessions.length,
    averageScore: user?.stats.averageScore ?? 0,
    scoreTrend,
    recentSessions,
    topStrengths,
    topWeaknesses,
    activeStudyPlan: activePlan
      ? {
          planId: activePlan.planId,
          percentComplete: activePlan.progress.percentComplete,
        }
      : null,
  };
}
