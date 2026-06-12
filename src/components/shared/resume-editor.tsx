'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { ParsedResumeData } from '@/types/entities';

interface ResumeEditorProps {
  resumeId: string;
  parsedData: ParsedResumeData;
  onSaved: (data: ParsedResumeData) => void;
}

export function ResumeEditor({ resumeId, parsedData, onSaved }: ResumeEditorProps) {
  const [form, setForm] = useState(parsedData);
  const [saving, setSaving] = useState(false);
  const [skillsInput, setSkillsInput] = useState(parsedData.skills.join(', '));

  async function handleSave() {
    setSaving(true);

    try {
      const payload = {
        ...form,
        skills: skillsInput
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      const response = await fetch(`/api/resume/${resumeId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parsedData: payload }),
      });

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.error?.message ?? 'Erro ao salvar');
      }

      toast.success('Currículo atualizado');
      onSaved(result.data.parsedData);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Nome</Label>
          <Input
            id="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            value={form.email ?? ''}
            onChange={(e) => setForm({ ...form, email: e.target.value || null })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Telefone</Label>
          <Input
            id="phone"
            value={form.phone ?? ''}
            onChange={(e) => setForm({ ...form, phone: e.target.value || null })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="summary">Resumo</Label>
        <Textarea
          id="summary"
          value={form.summary ?? ''}
          onChange={(e) => setForm({ ...form, summary: e.target.value || null })}
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="skills">Competências (separadas por vírgula)</Label>
        <Input id="skills" value={skillsInput} onChange={(e) => setSkillsInput(e.target.value)} />
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? 'Salvando...' : 'Salvar alterações'}
      </Button>
    </div>
  );
}
