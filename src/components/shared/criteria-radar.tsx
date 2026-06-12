import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { CriteriaScores } from '@/types/entities';

interface CriteriaRadarProps {
  scores: CriteriaScores;
  title?: string;
}

const criteriaLabels: Record<keyof CriteriaScores, string> = {
  technicalAccuracy: 'Precisão técnica',
  communicationClarity: 'Clareza',
  answerDepth: 'Profundidade',
  reasoningOrganization: 'Organização',
  demonstratedConfidence: 'Confiança',
};

export function CriteriaRadar({ scores, title = 'Critérios de avaliação' }: CriteriaRadarProps) {
  const entries = Object.entries(scores) as [keyof CriteriaScores, number][];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {entries.map(([key, value]) => (
          <div key={key} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span>{criteriaLabels[key]}</span>
              <span className="font-medium">{value.toFixed(1)}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${(value / 10) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
