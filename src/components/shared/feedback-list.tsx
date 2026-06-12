'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { CriteriaScores } from '@/types/entities';

export interface QuestionFeedbackItem {
  questionId: string;
  order: number;
  questionText: string;
  answerText: string;
  score: number;
  criteriaScores: CriteriaScores;
  positivePoints: string[];
  improvementPoints: string[];
  modelAnswer?: string;
}

interface FeedbackListProps {
  items: QuestionFeedbackItem[];
}

export function FeedbackList({ items }: FeedbackListProps) {
  return (
    <div className="space-y-4">
      {items.map((item) => (
        <QuestionFeedbackCard key={item.questionId} item={item} />
      ))}
    </div>
  );
}

function QuestionFeedbackCard({ item }: { item: QuestionFeedbackItem }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">Pergunta {item.order}</Badge>
          <Badge variant="outline">Score: {item.score.toFixed(1)}</Badge>
        </div>
        <CardTitle className="text-base leading-relaxed">{item.questionText}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="mb-1 text-xs font-medium text-muted-foreground">Sua resposta</p>
          <p className="text-sm whitespace-pre-wrap rounded-md bg-muted/50 p-3">{item.answerText}</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium text-green-700">Pontos positivos</p>
            <ul className="space-y-1">
              {item.positivePoints.map((point) => (
                <li key={point} className="text-sm">
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-amber-700">Melhorias</p>
            <ul className="space-y-1">
              {item.improvementPoints.map((point) => (
                <li key={point} className="text-sm">
                  {point}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {item.modelAnswer && (
          <div>
            <Button
              variant="ghost"
              size="sm"
              className="px-0"
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              {expanded ? 'Ocultar resposta modelo' : 'Ver resposta modelo'}
            </Button>
            {expanded && <ModelAnswer text={item.modelAnswer} />}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ModelAnswer({ text }: { text: string }) {
  return (
    <div className="mt-2 rounded-md border border-primary/20 bg-primary/5 p-4">
      <p className="mb-2 text-xs font-medium text-primary">Resposta modelo</p>
      <p className="text-sm whitespace-pre-wrap">{text}</p>
    </div>
  );
}
