'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface AnswerEditorProps {
  questionId: string;
  sessionId: string;
  initialText?: string;
  disabled?: boolean;
  onSubmit: (text: string, timeSpentSeconds: number) => Promise<void>;
  onDraftSaved?: () => void;
}

const AUTOSAVE_MS = 30_000;

export function AnswerEditor({
  questionId,
  sessionId,
  initialText = '',
  disabled = false,
  onSubmit,
  onDraftSaved,
}: AnswerEditorProps) {
  const [text, setText] = useState(initialText);
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const startTimeRef = useRef(Date.now());
  const textRef = useRef(text);

  useEffect(() => {
    setText(initialText);
    startTimeRef.current = Date.now();
    textRef.current = initialText;
  }, [questionId, initialText]);

  useEffect(() => {
    textRef.current = text;
  }, [text]);

  const saveDraft = useCallback(async () => {
    const currentText = textRef.current.trim();
    if (!currentText || disabled) return;

    setSavingDraft(true);
    try {
      const timeSpentSeconds = Math.floor((Date.now() - startTimeRef.current) / 1000);
      const response = await fetch(`/api/interview/${sessionId}/answers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionId,
          text: currentText,
          timeSpentSeconds,
          isDraft: true,
        }),
      });

      if (response.ok) {
        setLastSaved(new Date().toLocaleTimeString('pt-BR'));
        onDraftSaved?.();
      }
    } finally {
      setSavingDraft(false);
    }
  }, [disabled, onDraftSaved, questionId, sessionId]);

  useEffect(() => {
    if (disabled) return;

    const interval = setInterval(() => {
      void saveDraft();
    }, AUTOSAVE_MS);

    return () => clearInterval(interval);
  }, [disabled, saveDraft, questionId]);

  async function handleSubmit() {
    if (text.trim().length < 10) return;

    setSubmitting(true);
    try {
      const timeSpentSeconds = Math.floor((Date.now() - startTimeRef.current) / 1000);
      await onSubmit(text.trim(), timeSpentSeconds);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label htmlFor="answer">Sua resposta</Label>
        <span className="text-xs text-muted-foreground">
          {savingDraft && 'Salvando rascunho...'}
          {!savingDraft && lastSaved && `Rascunho salvo às ${lastSaved}`}
        </span>
      </div>
      <Textarea
        id="answer"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Escreva sua resposta aqui. Use o método STAR para perguntas comportamentais."
        className="min-h-[200px]"
        disabled={disabled || submitting}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{text.trim().length} caracteres</span>
        <Button onClick={handleSubmit} disabled={disabled || submitting || text.trim().length < 10}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Confirmar resposta
        </Button>
      </div>
    </div>
  );
}
