'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { SessionConfig } from '@/components/shared/session-config';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

import type { Seniority } from '@/types/entities';

interface JobOption {
  jobId: string;
  title: string;
  company: string;
  seniority: Seniority;
}

interface ResumeOption {
  resumeId: string;
  fileName: string;
  status: string;
}

export default function NewInterviewPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<JobOption[]>([]);
  const [resumes, setResumes] = useState<ResumeOption[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [jobsRes, resumesRes] = await Promise.all([
        fetch('/api/jobs'),
        fetch('/api/resume'),
      ]);

      const jobsData = await jobsRes.json();
      const resumesData = await resumesRes.json();

      if (jobsData.success) setJobs(jobsData.data);
      if (resumesData.success) setResumes(resumesData.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function handleSuccess(sessionId: string) {
    toast.success('Sessão criada! Gerando perguntas...');
    router.push(`/dashboard/interview/${sessionId}`);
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
          <h1 className="text-3xl font-bold tracking-tight">Nova entrevista</h1>
          <p className="text-muted-foreground">
            Configure a simulação com base na sua vaga e currículo
          </p>
        </div>
      </div>

      {(jobs.length === 0 || !resumes.some((r) => r.status === 'PARSED')) && (
        <Card className="border-amber-200 bg-amber-50">
          <CardHeader>
            <CardTitle className="text-amber-900">Pré-requisitos</CardTitle>
            <CardDescription className="text-amber-800">
              {jobs.length === 0 && 'Cadastre ao menos uma vaga. '}
              {!resumes.some((r) => r.status === 'PARSED') &&
                'Faça upload e aguarde o processamento do currículo.'}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex gap-2">
            {jobs.length === 0 && (
              <Button variant="outline" asChild>
                <Link href="/dashboard/jobs">Ir para vagas</Link>
              </Button>
            )}
            {!resumes.some((r) => r.status === 'PARSED') && (
              <Button variant="outline" asChild>
                <Link href="/dashboard/resume">Ir para currículo</Link>
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Configuração da sessão</CardTitle>
          <CardDescription>
            A IA gerará perguntas personalizadas com base no seu perfil e na vaga
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SessionConfig jobs={jobs} resumes={resumes} onSuccess={handleSuccess} />
        </CardContent>
      </Card>
    </div>
  );
}
