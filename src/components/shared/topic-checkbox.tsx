'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';

interface TopicCheckboxProps {
  topicId: string;
  completed: boolean;
  onToggle: (topicId: string, completed: boolean) => Promise<void>;
}

export function TopicCheckbox({ topicId, completed, onToggle }: TopicCheckboxProps) {
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(completed);

  useEffect(() => {
    setChecked(completed);
  }, [completed]);

  async function handleChange() {
    const next = !checked;
    setLoading(true);

    try {
      await onToggle(topicId, next);
      setChecked(next);
    } catch {
      setChecked(checked);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleChange}
      disabled={loading}
      className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-primary/40 bg-background"
      aria-label={checked ? 'Marcar como pendente' : 'Marcar como concluído'}
    >
      {loading ? (
        <Loader2 className="h-3 w-3 animate-spin" />
      ) : checked ? (
        <span className="text-xs text-primary">✓</span>
      ) : null}
    </button>
  );
}
