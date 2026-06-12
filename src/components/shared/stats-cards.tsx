import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface StatsCardsProps {
  totalInterviews: number;
  averageScore: number;
  studyPlanProgress: number | null;
}

export function StatsCards({ totalInterviews, averageScore, studyPlanProgress }: StatsCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Entrevistas realizadas
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{totalInterviews}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Média de pontuação
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">{averageScore.toFixed(1)}</div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Plano de estudos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">
            {studyPlanProgress !== null ? `${studyPlanProgress}%` : '—'}
          </div>
          <p className="text-xs text-muted-foreground">progresso do plano ativo</p>
        </CardContent>
      </Card>
    </div>
  );
}
