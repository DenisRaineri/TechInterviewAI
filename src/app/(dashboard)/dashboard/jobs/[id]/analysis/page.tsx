'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { AnalysisBreakdown } from '@/components/shared/analysis-breakdown';
import { MatchScoreGauge } from '@/components/shared/match-score-gauge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Seniority } from '@/types/entities';

interface JobData {
  jobId: string;
  title: string;
  company: string;
  seniority: Seniority;
}

interface ResumeOption {
  resumeId: string;
  fileName: string;
  status: string;
  isActive?: boolean;
}

interface AnalysisData {
  analysisId: string;
  matchScore: number;
  pontosFortes: string[];
  pontosFracos: string[];
  habilidadesAusentes: string[];
  recomendacoes: string[];
  technologiesPresent: string[];
  technologiesMissing: string[];
  createdAt: string;
}

export default function JobAnalysisPage() {
  const params = useParams<{ id: string }>();
  const jobId = params.id;

  const [job, setJob] = useState<JobData | null>(null);
  const [resumes, setResumes] = useState<ResumeOption[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [jobRes, resumeRes, analysisRes] = await Promise.all([
        fetch(`/api/jobs/${jobId}`),
        fetch('/api/resume'),
        fetch(`/api/jobs/${jobId}/analysis`),
      ]);

      const jobResult = await jobRes.json();
      const resumeResult = await resumeRes.json();
      const analysisResult = await analysisRes.json();

      if (jobResult.success) setJob(jobResult.data);

      if (resumeResult.success) {
        const parsed = (resumeResult.data as ResumeOption[]).filter(
          (r) => r.status === 'PARSED' && r.isActive !== false,
        );
        setResumes(parsed);
        if (parsed.length > 0) setSelectedResumeId(parsed[0].resumeId);
      }

      if (analysisResult.success && analysisResult.data.length > 0) {
        setAnalysis(analysisResult.data[0]);
      }
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAnalyze() {
    if (!selectedResumeId) {
      toast.error('Selecione um currículo parseado');
      return;
    }

    setAnalyzing(true);

    try {
      const response = await fetch(`/api/jobs/${jobId}/analysis`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resumeId: selectedResumeId }),
      });

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error?.message ?? 'Erro na análise');
      }

      setAnalysis(result.data);
      toast.success('Análise concluída');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro na análise');
    } finally {
      setAnalyzing(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center">
        <p className="text-muted-foreground">Vaga não encontrada</p>
        <Button asChild className="mt-4">
          <Link href="/dashboard/jobs">Voltar</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Button asChild variant="ghost" size="sm" className="mb-4">
          <Link href="/dashboard/jobs">
            <ArrowLeft className="h-4 w-4" />
            Voltar para vagas
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Análise de Compatibilidade</h1>
        <p className="text-muted-foreground">
          {job.title} — {job.company}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Executar análise</CardTitle>
          <CardDescription>
            Compare seu currículo parseado com os requisitos da vaga
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {resumes.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-center">
              <p className="mb-2 text-sm text-muted-foreground">
                Nenhum currículo parseado disponível
              </p>
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/resume">Fazer upload do currículo</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <label htmlFor="resume" className="text-sm font-medium">
                  Currículo
                </label>
                <select
                  id="resume"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={selectedResumeId}
                  onChange={(e) => setSelectedResumeId(e.target.value)}
                >
                  {resumes.map((resume) => (
                    <option key={resume.resumeId} value={resume.resumeId}>
                      {resume.fileName}
                    </option>
                  ))}
                </select>
              </div>
              <Button onClick={handleAnalyze} disabled={analyzing}>
                {analyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Analisando...
                  </>
                ) : (
                  'Analisar compatibilidade'
                )}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {analysis && (
        <>
          <Card>
            <CardContent className="flex flex-col items-center py-8">
              <MatchScoreGauge score={analysis.matchScore} />
              <p className="mt-4 text-sm text-muted-foreground">
                Análise realizada em{' '}
                {new Date(analysis.createdAt).toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </CardContent>
          </Card>

          <AnalysisBreakdown
            pontosFortes={analysis.pontosFortes}
            pontosFracos={analysis.pontosFracos}
            habilidadesAusentes={analysis.habilidadesAusentes}
            recomendacoes={analysis.recomendacoes}
            technologiesPresent={analysis.technologiesPresent}
            technologiesMissing={analysis.technologiesMissing}
          />
        </>
      )}
    </div>
  );
}
