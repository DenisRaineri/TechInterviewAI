'use client';

import Link from 'next/link';
import { Briefcase, ChevronRight, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Seniority } from '@/types/entities';

const seniorityLabels: Record<Seniority, string> = {
  JUNIOR: 'Júnior',
  PLENO: 'Pleno',
  SENIOR: 'Sênior',
};

export interface JobCardData {
  jobId: string;
  title: string;
  company: string;
  seniority: Seniority;
  requiredTechnologies: string[];
  createdAt: string;
}

interface JobCardProps {
  job: JobCardData;
  onDelete?: (jobId: string) => void;
}

export function JobCard({ job, onDelete }: JobCardProps) {
  async function handleDelete() {
    if (!confirm('Deseja remover esta vaga?')) return;

    try {
      const response = await fetch(`/api/jobs/${job.jobId}`, { method: 'DELETE' });
      const result = await response.json();
      if (!result.success) throw new Error(result.error?.message);
      toast.success('Vaga removida');
      onDelete?.(job.jobId);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro ao remover');
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Briefcase className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{job.title}</CardTitle>
              <CardDescription>{job.company}</CardDescription>
            </div>
          </div>
          <Badge variant="secondary">{seniorityLabels[job.seniority]}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {job.requiredTechnologies.slice(0, 5).map((tech) => (
            <Badge key={tech} variant="outline">
              {tech}
            </Badge>
          ))}
          {job.requiredTechnologies.length > 5 && (
            <Badge variant="outline">+{job.requiredTechnologies.length - 5}</Badge>
          )}
        </div>

        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={handleDelete} className="text-destructive">
            <Trash2 className="h-4 w-4" />
            Remover
          </Button>
          <Button asChild size="sm">
            <Link href={`/dashboard/jobs/${job.jobId}/analysis`}>
              Analisar compatibilidade
              <ChevronRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
