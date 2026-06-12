import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SkillScore {
  skill: string;
  averageScore: number;
  count: number;
}

interface StrengthWeaknessProps {
  strengths: SkillScore[];
  weaknesses: SkillScore[];
}

export function StrengthWeakness({ strengths, weaknesses }: StrengthWeaknessProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-green-700">Top competências</CardTitle>
        </CardHeader>
        <CardContent>
          {strengths.length === 0 ? (
            <p className="text-sm text-muted-foreground">Dados insuficientes</p>
          ) : (
            <ul className="space-y-2">
              {strengths.map((item) => (
                <li key={item.skill} className="flex items-center justify-between text-sm">
                  <span>{item.skill}</span>
                  <span className="font-medium text-green-700">
                    {item.averageScore.toFixed(1)} ({item.count}x)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-amber-700">Áreas de melhoria</CardTitle>
        </CardHeader>
        <CardContent>
          {weaknesses.length === 0 ? (
            <p className="text-sm text-muted-foreground">Dados insuficientes</p>
          ) : (
            <ul className="space-y-2">
              {weaknesses.map((item) => (
                <li key={item.skill} className="flex items-center justify-between text-sm">
                  <span>{item.skill}</span>
                  <span className="font-medium text-amber-700">
                    {item.averageScore.toFixed(1)} ({item.count}x)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
