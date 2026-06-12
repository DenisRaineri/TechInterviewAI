'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { toast } from 'sonner';
import { JobCard, type JobCardData } from '@/components/shared/job-card';
import { JobForm } from '@/components/shared/job-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function JobsPage() {
  const [jobs, setJobs] = useState<JobCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const loadJobs = useCallback(async () => {
    try {
      const response = await fetch('/api/jobs');
      const result = await response.json();
      if (result.success) {
        setJobs(result.data);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  function handleJobCreated() {
    toast.success('Vaga cadastrada com sucesso');
    setShowForm(false);
    loadJobs();
  }

  function handleJobDeleted(jobId: string) {
    setJobs((prev) => prev.filter((j) => j.jobId !== jobId));
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Vagas</h1>
          <p className="text-muted-foreground">
            Cadastre vagas de interesse e analise sua compatibilidade
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" />
            Nova vaga
          </Button>
        )}
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Cadastrar vaga</CardTitle>
            <CardDescription>Informe os detalhes da vaga desejada</CardDescription>
          </CardHeader>
          <CardContent>
            <JobForm onSuccess={handleJobCreated} onCancel={() => setShowForm(false)} />
          </CardContent>
        </Card>
      )}

      {jobs.length === 0 && !showForm ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="mb-4 text-muted-foreground">Nenhuma vaga cadastrada ainda</p>
            <Button onClick={() => setShowForm(true)}>
              <Plus className="h-4 w-4" />
              Cadastrar primeira vaga
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job.jobId} job={job} onDelete={handleJobDeleted} />
          ))}
        </div>
      )}
    </div>
  );
}
