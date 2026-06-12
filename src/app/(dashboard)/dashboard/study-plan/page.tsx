'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { StudyPlanTimeline } from '@/components/shared/study-plan-timeline';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import type { StudyPlan, StudyWeek } from '@/types/entities';

interface AnalysisOption {
  analysisId: string;
  jobId: string;
  label: string;
  matchScore: number;
}

interface PlanData {
  planId: string;
  durationWeeks: number;
  status: string;
  weeks: StudyWeek[];
  progress: StudyPlan['progress'];
}

export default function StudyPlanPage() {
  const [plan, setPlan] = useState<PlanData | null>(null);
  const [analyses, setAnalyses] = useState<AnalysisOption[]>([]);
  const [selectedAnalysisId, setSelectedAnalysisId] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [plansRes, jobsRes] = await Promise.all([
        fetch('/api/study-plan?status=ACTIVE'),
        fetch('/api/jobs'),
      ]);

      const plansData = await plansRes.json();
      const jobsData = await jobsRes.json();

      if (plansData.success && plansData.data.length > 0) {
        setPlan(plansData.data[0]);
      }

      if (jobsData.success) {
        const analysisOptions: AnalysisOption[] = [];

        await Promise.all(
          jobsData.data.map(async (job: { jobId: string; title: string; company: string }) => {
            const res = await fetch(`/api/jobs/${job.jobId}/analysis`);
            const data = await res.json();
            if (data.success) {
              for (const analysis of data.data) {
                analysisOptions.push({
                  analysisId: analysis.analysisId,
                  jobId: job.jobId,
                  label: `${job.title} — ${job.company} (${analysis.matchScore}%)`,
                  matchScore: analysis.matchScore,
                });
              }
            }
          }),
        );

        analysisOptions.sort((a, b) => b.matchScore - a.matchScore);
        setAnalyses(analysisOptions);
        if (analysisOptions[0]) setSelectedAnalysisId(analysisOptions[0].analysisId);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleGenerate() {
    if (!selectedAnalysisId) {
      toast.error('Selecione uma análise de compatibilidade');
      return;
    }

    setGenerating(true);

    try {
      const response = await fetch('/api/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ analysisId: selectedAnalysisId, durationWeeks: 4 }),
      });

      const result = await response.json();

      if (!result.success) {
        toast.error(result.error?.message ?? 'Erro ao gerar plano');
        return;
      }

      toast.success('Plano de estudos gerado!');
      setPlan(result.data);
    } finally {
      setGenerating(false);
    }
  }

  async function handleTopicToggle(topicId: string, completed: boolean) {
    if (!plan) return;

    const response = await fetch(`/api/study-plan/${plan.planId}/topics/${topicId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed }),
    });

    const result = await response.json();

    if (!result.success) {
      toast.error(result.error?.message ?? 'Erro ao atualizar tópico');
      throw new Error('update failed');
    }

    setPlan(result.data);
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Plano de estudos</h1>
          <p className="text-muted-foreground">
            Plano personalizado de 4 semanas com base na sua análise de compatibilidade
          </p>
        </div>
      </div>

      {!plan && (
        <>
          {analyses.length === 0 ? (
            <Card className="border-amber-200 bg-amber-50">
              <CardHeader>
                <CardTitle className="text-amber-900">Análise necessária</CardTitle>
                <CardDescription className="text-amber-800">
                  Realize uma análise de compatibilidade em uma vaga antes de gerar o plano.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" asChild>
                  <Link href="/dashboard/jobs">Ir para vagas</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Gerar plano</CardTitle>
                <CardDescription>
                  A IA criará um cronograma de 4 semanas focado nas suas lacunas
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="analysis">Análise de compatibilidade</Label>
                  <select
                    id="analysis"
                    value={selectedAnalysisId}
                    onChange={(event) => setSelectedAnalysisId(event.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    {analyses.map((analysis) => (
                      <option key={analysis.analysisId} value={analysis.analysisId}>
                        {analysis.label}
                      </option>
                    ))}
                  </select>
                </div>
                <Button onClick={handleGenerate} disabled={generating}>
                  {generating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  Gerar plano de 4 semanas
                </Button>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {plan && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Plano de {plan.durationWeeks} semanas · Status: {plan.status}
            </p>
            <Button variant="outline" size="sm" onClick={() => setPlan(null)}>
              Gerar novo plano
            </Button>
          </div>
          <StudyPlanTimeline
            weeks={plan.weeks}
            percentComplete={plan.progress.percentComplete}
            onTopicToggle={handleTopicToggle}
          />
        </>
      )}
    </div>
  );
}
