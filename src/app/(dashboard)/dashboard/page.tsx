'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Briefcase, MessageSquare, TrendingUp } from 'lucide-react';
import { RecentSessions } from '@/components/shared/recent-sessions';
import { ScoreChart } from '@/components/shared/score-chart';
import { StatsCards } from '@/components/shared/stats-cards';
import { StrengthWeakness } from '@/components/shared/strength-weakness';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/useAuth';

interface DashboardStats {
  totalInterviews: number;
  averageScore: number;
  scoreTrend: { date: string; score: number }[];
  recentSessions: {
    sessionId: string;
    jobTitle: string;
    company: string;
    overallScore: number;
    completedAt: string;
  }[];
  topStrengths: { skill: string; averageScore: number; count: number }[];
  topWeaknesses: { skill: string; averageScore: number; count: number }[];
  activeStudyPlan: { planId: string; percentComplete: number } | null;
}

const quickActions = [
  { title: 'Upload de Currículo', icon: FileText, href: '/dashboard/resume' },
  { title: 'Cadastrar Vaga', icon: Briefcase, href: '/dashboard/jobs' },
  { title: 'Simular Entrevista', icon: MessageSquare, href: '/dashboard/interview/new' },
  { title: 'Plano de Estudos', icon: TrendingUp, href: '/dashboard/study-plan' },
];

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    try {
      const response = await fetch('/api/dashboard/stats');
      const result = await response.json();
      if (result.success) setStats(result.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (authLoading || loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Olá, {user?.name?.split(' ')[0] ?? 'Candidato'}
        </h1>
        <p className="text-muted-foreground">Acompanhe sua evolução e próximos passos</p>
      </div>

      <StatsCards
        totalInterviews={stats?.totalInterviews ?? 0}
        averageScore={stats?.averageScore ?? 0}
        studyPlanProgress={stats?.activeStudyPlan?.percentComplete ?? null}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <ScoreChart data={stats?.scoreTrend ?? []} />
        <RecentSessions sessions={stats?.recentSessions ?? []} />
      </div>

      <StrengthWeakness
        strengths={stats?.topStrengths ?? []}
        weaknesses={stats?.topWeaknesses ?? []}
      />

      <div>
        <h2 className="mb-4 text-xl font-semibold">Atalhos</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href} className="block">
                <Card className="transition-colors hover:border-primary/50 hover:bg-muted/30">
                  <CardHeader>
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <CardTitle className="text-base">{action.title}</CardTitle>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {stats?.activeStudyPlan && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-base">Plano de estudos ativo</CardTitle>
            <CardDescription>
              {stats.activeStudyPlan.percentComplete}% concluído — continue seus estudos
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}
