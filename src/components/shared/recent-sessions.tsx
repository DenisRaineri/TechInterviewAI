import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface RecentSession {
  sessionId: string;
  jobTitle: string;
  company: string;
  overallScore: number;
  completedAt: string;
}

interface RecentSessionsProps {
  sessions: RecentSession[];
}

export function RecentSessions({ sessions }: RecentSessionsProps) {
  if (sessions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Entrevistas recentes</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Nenhuma entrevista concluída ainda.{' '}
            <Link href="/dashboard/interview/new" className="text-primary underline">
              Inicie uma simulação
            </Link>
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Entrevistas recentes</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {sessions.map((session) => (
          <Link
            key={session.sessionId}
            href={`/dashboard/interview/${session.sessionId}/result`}
            className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50"
          >
            <div>
              <p className="font-medium">{session.jobTitle}</p>
              <p className="text-xs text-muted-foreground">{session.company}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-primary">{session.overallScore.toFixed(1)}</p>
              <p className="text-xs text-muted-foreground">
                {new Date(session.completedAt).toLocaleDateString('pt-BR')}
              </p>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
