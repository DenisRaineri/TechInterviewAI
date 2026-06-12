'use client';

import { useCallback, useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { AnswerEditor } from '@/components/shared/answer-editor';
import { ProgressBar } from '@/components/shared/progress-bar';
import { QuestionCard, type QuestionData } from '@/components/shared/question-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface SessionData {
  sessionId: string;
  status: string;
  progress: {
    totalQuestions: number;
    answeredQuestions: number;
    currentQuestionIndex: number;
  };
  currentQuestion: QuestionData | null;
  currentAnswer: { text: string } | null;
  job: { title: string; company: string } | null;
}

export default function InterviewSimulatorPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const sessionId = params.id;

  const [session, setSession] = useState<SessionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  const loadSession = useCallback(async () => {
    try {
      const response = await fetch(`/api/interview/${sessionId}`);
      const result = await response.json();

      if (result.success) {
        setSession(result.data);
        setTimerSeconds(0);
      } else {
        toast.error(result.error?.message ?? 'Sessão não encontrada');
        router.push('/dashboard/interview/new');
      }
    } finally {
      setLoading(false);
    }
  }, [router, sessionId]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  useEffect(() => {
    if (!session?.currentQuestion || session.status === 'EVALUATING') return;

    const interval = setInterval(() => {
      setTimerSeconds((value) => value + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [session?.currentQuestion?.questionId, session?.status]);

  async function handleSubmitAnswer(text: string, timeSpentSeconds: number) {
    const questionId = session?.currentQuestion?.questionId;
    if (!questionId) return;

    const response = await fetch(`/api/interview/${sessionId}/answers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId, text, timeSpentSeconds, isDraft: false }),
    });

    const result = await response.json();

    if (!result.success) {
      toast.error(result.error?.message ?? 'Erro ao enviar resposta');
      return;
    }

    toast.success('Resposta registrada');

    if (result.data.isLastQuestion) {
      setSession((current) =>
        current
          ? {
              ...current,
              progress: result.data.progress,
              currentQuestion: null,
            }
          : null,
      );
      return;
    }

    await loadSession();
  }

  async function handleComplete() {
    setCompleting(true);

    try {
      const response = await fetch(`/api/interview/${sessionId}/complete`, {
        method: 'POST',
      });
      const result = await response.json();

      if (!result.success) {
        toast.error(result.error?.message ?? 'Erro ao finalizar sessão');
        return;
      }

      toast.success('Entrevista finalizada! Avaliando suas respostas...');
      router.push(`/dashboard/interview/${sessionId}/result`);
    } finally {
      setCompleting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) return null;

  const allAnswered = session.progress.answeredQuestions >= session.progress.totalQuestions;
  const isEvaluating = session.status === 'EVALUATING' || session.status === 'COMPLETED';

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/interview/new">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Simulador de entrevista</h1>
          {session.job && (
            <p className="text-muted-foreground">
              {session.job.title} — {session.job.company}
            </p>
          )}
        </div>
      </div>

      <ProgressBar
        answered={session.progress.answeredQuestions}
        total={session.progress.totalQuestions}
      />

      {isEvaluating && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              Sessão finalizada
            </CardTitle>
            <CardDescription>
              Suas respostas estão sendo avaliadas pela IA.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href={`/dashboard/interview/${sessionId}/result`}>Ver resultado</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {!isEvaluating && session.currentQuestion && (
        <>
          <QuestionCard question={session.currentQuestion} timerSeconds={timerSeconds} />

          <Card>
            <CardContent className="pt-6">
              <AnswerEditor
                key={session.currentQuestion.questionId}
                questionId={session.currentQuestion.questionId}
                sessionId={sessionId}
                initialText={session.currentAnswer?.text ?? ''}
                onSubmit={handleSubmitAnswer}
              />
            </CardContent>
          </Card>
        </>
      )}

      {!isEvaluating && allAnswered && !session.currentQuestion && (
        <Card>
          <CardHeader>
            <CardTitle>Todas as perguntas respondidas</CardTitle>
            <CardDescription>
              Finalize a sessão para iniciar a avaliação das suas respostas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={handleComplete} disabled={completing}>
              {completing && <Loader2 className="h-4 w-4 animate-spin" />}
              Finalizar entrevista
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
