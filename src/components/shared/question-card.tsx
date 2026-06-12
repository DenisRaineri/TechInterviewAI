import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { QuestionType, Seniority } from '@/types/entities';

export interface QuestionData {
  questionId: string;
  order: number;
  type: QuestionType;
  category?: string;
  difficulty?: Seniority;
  text: string;
  suggestedTimeMinutes: number;
  tags?: string[];
}

interface QuestionCardProps {
  question: QuestionData;
  timerSeconds?: number;
}

const typeLabels: Record<QuestionType, string> = {
  TECHNICAL: 'Técnica',
  SYSTEM_DESIGN: 'System Design',
  BEHAVIORAL: 'Comportamental',
};

export function QuestionCard({ question, timerSeconds }: QuestionCardProps) {
  const minutes = Math.floor((timerSeconds ?? 0) / 60);
  const seconds = (timerSeconds ?? 0) % 60;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary">Pergunta {question.order}</Badge>
          <Badge variant="outline">{typeLabels[question.type]}</Badge>
          {question.category && <Badge variant="outline">{question.category}</Badge>}
          <span className="ml-auto text-sm text-muted-foreground">
            Sugerido: {question.suggestedTimeMinutes} min
            {timerSeconds !== undefined && (
              <span className="ml-2 font-mono text-foreground">
                · {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </span>
            )}
          </span>
        </div>
        <CardTitle className="text-lg leading-relaxed">{question.text}</CardTitle>
      </CardHeader>
      {question.tags && question.tags.length > 0 && (
        <CardContent>
          <div className="flex flex-wrap gap-1">
            {question.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
}
