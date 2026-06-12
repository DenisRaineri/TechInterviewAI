'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { CriteriaRadar } from '@/components/shared/criteria-radar';
import { FeedbackList, type QuestionFeedbackItem } from '@/components/shared/feedback-list';
import { ScoreCard } from '@/components/shared/score-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { CriteriaScores } from '@/types/entities';

interface EvaluatingResult {
  sessionId: string;
  status: 'EVALUATING';
  message: string;
}

interface CompletedResult {
  sessionId: string;
  status: 'COMPLETED';
  overallScore: number;
  criteriaScores: CriteriaScores;
  summary: string;
  strengths: string[];
  improvements: string[];
  questionFeedbacks: QuestionFeedbackItem[];
  completedAt?: string;
}

type EvaluationResult = EvaluatingResult | CompletedResult;

const POLL_INTERVAL_MS = 3000;

export default function InterviewResultPage() {
  const params = useParams<{ id: string }>();
  const sessionId = params.id;

  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);

  const loadResult = useCallback(async () => {
    const response = await fetch(`/api/interview/${sessionId}/result`);
    const data = await response.json();

    if (data.success) {
      setResult(data.data);
    } else {
      toast.error(data.error?.message ?? 'Erro ao carregar resultado');
    }

    setLoading(false);
  }, [sessionId]);

  useEffect(() => {
    loadResult();
  }, [loadResult]);

  useEffect(() => {
    if (result?.status !== 'EVALUATING') return;

    const interval = setInterval(() => {
      void loadResult();
    }, POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [loadResult, result?.status]);

  async function handleRetryEvaluation() {
    setRetrying(true);
    try {
      const response = await fetch(`/api/interview/${sessionId}/evaluate`, { method: 'POST' });
      const data = await response.json();

      if (data.success) {
        toast.success('Reavaliação iniciada');
        setResult({ sessionId, status: 'EVALUATING', message: data.data.message });
        await loadResult();
      } else {
        toast.error(data.error?.message ?? 'Erro ao reavaliar');
      }
    } finally {
      setRetrying(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!result) return null;

  if (result.status === 'EVALUATING') {
    return (
      <div className="space-y-8">
        <Header sessionId={sessionId} />
        <Card className="border-primary/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              Avaliando suas respostas
            </CardTitle>
            <CardDescription>
              {result.message} A página atualiza automaticamente a cada 3 segundos.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onClick={handleRetryEvaluation} disabled={retrying}>
              {retrying ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              Reavaliar
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Header sessionId={sessionId} />

      <div className="grid gap-4 md:grid-cols-3">
        <ScoreCard overallScore={result.overallScore} />
        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Resumo</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{result.summary}</p>
          </CardContent>
        </Card>
      </div>

      <CriteriaRadar scores={result.criteriaScores} />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base text-green-700">
              <CheckCircle2 className="h-5 w-5" />
              Pontos fortes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.strengths.map((item) => (
                <li key={item} className="text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-amber-700">Oportunidades de melhoria</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {result.improvements.map((item) => (
                <li key={item} className="text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-semibold">Feedback por pergunta</h2>
        <FeedbackList items={result.questionFeedbacks} />
      </div>
    </div>
  );
}

function Header({ sessionId }: { sessionId: string }) {
  return (
    <div className="flex items-center gap-4">
      <Button variant="ghost" size="sm" asChild>
        <Link href={`/dashboard/interview/${sessionId}`}>
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Link>
      </Button>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Resultado da entrevista</h1>
        <p className="text-muted-foreground">Avaliação detalhada das suas respostas</p>
      </div>
    </div>
  );
}
