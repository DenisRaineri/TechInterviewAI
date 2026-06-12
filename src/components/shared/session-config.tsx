'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { QuestionType, Seniority } from '@/types/entities';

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

interface SessionConfigProps {
  jobs: JobOption[];
  resumes: ResumeOption[];
  onSuccess: (sessionId: string) => void;
}

const seniorityOptions: { value: Seniority; label: string }[] = [
  { value: 'JUNIOR', label: 'Júnior' },
  { value: 'PLENO', label: 'Pleno' },
  { value: 'SENIOR', label: 'Sênior' },
];

const questionTypes: { value: QuestionType; label: string }[] = [
  { value: 'TECHNICAL', label: 'Técnicas' },
  { value: 'SYSTEM_DESIGN', label: 'System Design' },
  { value: 'BEHAVIORAL', label: 'Comportamentais' },
];

export function SessionConfig({ jobs, resumes, onSuccess }: SessionConfigProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [jobId, setJobId] = useState(jobs[0]?.jobId ?? '');
  const [resumeId, setResumeId] = useState(
    resumes.find((resume) => resume.status === 'PARSED')?.resumeId ?? '',
  );
  const [seniority, setSeniority] = useState<Seniority>('PLENO');
  const [questionCount, setQuestionCount] = useState(10);
  const [types, setTypes] = useState<QuestionType[]>([
    'TECHNICAL',
    'SYSTEM_DESIGN',
    'BEHAVIORAL',
  ]);

  const parsedResumes = resumes.filter((resume) => resume.status === 'PARSED');

  function toggleType(type: QuestionType) {
    setTypes((current) =>
      current.includes(type) ? current.filter((item) => item !== type) : [...current, type],
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!jobId || !resumeId) {
      setError('Selecione uma vaga e um currículo processado');
      return;
    }

    if (types.length === 0) {
      setError('Selecione ao menos um tipo de pergunta');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId,
          resumeId,
          config: {
            seniority,
            questionCount,
            types,
          },
        }),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.error?.message ?? 'Erro ao criar sessão');
        return;
      }

      onSuccess(result.data.sessionId);
    } catch {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="jobId">Vaga</Label>
          <select
            id="jobId"
            value={jobId}
            onChange={(event) => setJobId(event.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            disabled={jobs.length === 0}
          >
            {jobs.length === 0 && <option value="">Nenhuma vaga cadastrada</option>}
            {jobs.map((job) => (
              <option key={job.jobId} value={job.jobId}>
                {job.title} — {job.company}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="resumeId">Currículo</Label>
          <select
            id="resumeId"
            value={resumeId}
            onChange={(event) => setResumeId(event.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            disabled={parsedResumes.length === 0}
          >
            {parsedResumes.length === 0 && (
              <option value="">Nenhum currículo processado</option>
            )}
            {parsedResumes.map((resume) => (
              <option key={resume.resumeId} value={resume.resumeId}>
                {resume.fileName}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="seniority">Nível da entrevista</Label>
          <select
            id="seniority"
            value={seniority}
            onChange={(event) => setSeniority(event.target.value as Seniority)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {seniorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="questionCount">Quantidade de perguntas</Label>
          <Input
            id="questionCount"
            type="number"
            min={5}
            max={20}
            value={questionCount}
            onChange={(event) => setQuestionCount(Number(event.target.value))}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Tipos de pergunta</Label>
        <div className="flex flex-wrap gap-2">
          {questionTypes.map((type) => (
            <Button
              key={type.value}
              type="button"
              variant={types.includes(type.value) ? 'default' : 'outline'}
              size="sm"
              onClick={() => toggleType(type.value)}
            >
              {type.label}
            </Button>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={loading || jobs.length === 0 || parsedResumes.length === 0}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Iniciar simulação
      </Button>
    </form>
  );
}
