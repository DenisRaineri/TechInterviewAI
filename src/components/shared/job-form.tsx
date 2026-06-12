'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { createJobSchema, type CreateJobInput } from '@/validators/job.schema';
import type { Seniority } from '@/types/entities';

interface JobFormProps {
  onSuccess: () => void;
  onCancel?: () => void;
}

const seniorityOptions: { value: Seniority; label: string }[] = [
  { value: 'JUNIOR', label: 'Júnior' },
  { value: 'PLENO', label: 'Pleno' },
  { value: 'SENIOR', label: 'Sênior' },
];

export function JobForm({ onSuccess, onCancel }: JobFormProps) {
  const [loading, setLoading] = useState(false);
  const [techInput, setTechInput] = useState('');
  const [technologies, setTechnologies] = useState<string[]>([]);

  const form = useForm<Omit<CreateJobInput, 'requiredTechnologies'>>({
    resolver: zodResolver(createJobSchema.omit({ requiredTechnologies: true })),
    defaultValues: {
      title: '',
      company: '',
      description: '',
      seniority: 'PLENO',
      location: '',
    },
  });

  function addTechnology() {
    const tech = techInput.trim();
    if (!tech || technologies.includes(tech)) return;
    setTechnologies([...technologies, tech]);
    setTechInput('');
  }

  function removeTechnology(tech: string) {
    setTechnologies(technologies.filter((t) => t !== tech));
  }

  async function onSubmit(data: Omit<CreateJobInput, 'requiredTechnologies'>) {
    if (technologies.length === 0) {
      form.setError('root', { message: 'Informe ao menos uma tecnologia' });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, requiredTechnologies: technologies }),
      });

      const result = await response.json();
      if (!result.success) throw new Error(result.error?.message ?? 'Erro ao cadastrar vaga');

      form.reset();
      setTechnologies([]);
      onSuccess();
    } catch (error) {
      form.setError('root', {
        message: error instanceof Error ? error.message : 'Erro ao cadastrar',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Cargo</Label>
          <Input id="title" placeholder="Senior Full Stack Engineer" {...form.register('title')} />
          {form.formState.errors.title && (
            <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="company">Empresa</Label>
          <Input id="company" placeholder="StartupXYZ" {...form.register('company')} />
          {form.formState.errors.company && (
            <p className="text-sm text-destructive">{form.formState.errors.company.message}</p>
          )}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="seniority">Senioridade</Label>
          <select
            id="seniority"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            {...form.register('seniority')}
          >
            {seniorityOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="location">Localização (opcional)</Label>
          <Input id="location" placeholder="Remoto" {...form.register('location')} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição da vaga</Label>
        <Textarea
          id="description"
          rows={5}
          placeholder="Descreva responsabilidades, requisitos e benefícios..."
          {...form.register('description')}
        />
        {form.formState.errors.description && (
          <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="tech">Tecnologias exigidas</Label>
        <div className="flex gap-2">
          <Input
            id="tech"
            placeholder="Node.js, React, AWS..."
            value={techInput}
            onChange={(e) => setTechInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTechnology();
              }
            }}
          />
          <Button type="button" variant="outline" onClick={addTechnology}>
            Adicionar
          </Button>
        </div>
        {technologies.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-2">
            {technologies.map((tech) => (
              <Badge key={tech} variant="secondary" className="gap-1">
                {tech}
                <button type="button" onClick={() => removeTechnology(tech)}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </div>

      {form.formState.errors.root && (
        <p className="text-sm text-destructive">{form.formState.errors.root.message}</p>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={loading}>
          {loading ? 'Salvando...' : 'Cadastrar vaga'}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}
