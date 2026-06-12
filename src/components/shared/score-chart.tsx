import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ScoreTrendPoint {
  date: string;
  score: number;
}

interface ScoreChartProps {
  data: ScoreTrendPoint[];
}

export function ScoreChart({ data }: ScoreChartProps) {
  const maxScore = 10;

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Evolução de score</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Complete entrevistas para ver sua evolução ao longo do tempo.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Evolução de score</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex h-48 items-end gap-2">
          {data.map((point) => (
            <div key={point.date} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-xs font-medium">{point.score.toFixed(1)}</span>
              <div
                className="w-full rounded-t-md bg-primary/80 transition-all"
                style={{ height: `${(point.score / maxScore) * 100}%`, minHeight: '4px' }}
              />
              <span className="text-[10px] text-muted-foreground">
                {point.date.slice(5).replace('-', '/')}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
