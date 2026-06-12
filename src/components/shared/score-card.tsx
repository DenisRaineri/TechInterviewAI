import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ScoreCardProps {
  overallScore: number;
  label?: string;
}

export function ScoreCard({ overallScore, label = 'Score geral' }: ScoreCardProps) {
  const percentage = Math.round((overallScore / 10) * 100);
  const color =
    overallScore >= 8 ? 'text-green-600' : overallScore >= 6 ? 'text-amber-600' : 'text-red-600';

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`text-5xl font-bold ${color}`}>{overallScore.toFixed(1)}</div>
        <p className="mt-1 text-sm text-muted-foreground">de 10 · {percentage}%</p>
      </CardContent>
    </Card>
  );
}
