import { CheckCircle2, AlertTriangle, Lightbulb, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface AnalysisBreakdownProps {
  pontosFortes: string[];
  pontosFracos: string[];
  habilidadesAusentes: string[];
  recomendacoes: string[];
  technologiesPresent: string[];
  technologiesMissing: string[];
}

export function AnalysisBreakdown({
  pontosFortes,
  pontosFracos,
  habilidadesAusentes,
  recomendacoes,
  technologiesPresent,
  technologiesMissing,
}: AnalysisBreakdownProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base text-green-700">
            <CheckCircle2 className="h-5 w-5" />
            Pontos fortes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {pontosFortes.map((item) => (
              <li key={item} className="text-sm">
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base text-orange-700">
            <AlertTriangle className="h-5 w-5" />
            Pontos fracos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {pontosFracos.map((item) => (
              <li key={item} className="text-sm">
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base text-red-700">
            <XCircle className="h-5 w-5" />
            Habilidades ausentes
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {habilidadesAusentes.length > 0 ? (
            habilidadesAusentes.map((skill) => (
              <Badge key={skill} variant="outline" className="border-red-200 text-red-700">
                {skill}
              </Badge>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Nenhuma habilidade crítica ausente</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base text-blue-700">
            <Lightbulb className="h-5 w-5" />
            Recomendações
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {recomendacoes.map((item) => (
              <li key={item} className="text-sm">
                {item}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {(technologiesPresent.length > 0 || technologiesMissing.length > 0) && (
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Tecnologias</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {technologiesPresent.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium text-green-700">Presentes no currículo</p>
                <div className="flex flex-wrap gap-2">
                  {technologiesPresent.map((tech) => (
                    <Badge key={tech} variant="secondary">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {technologiesMissing.length > 0 && (
              <div>
                <p className="mb-2 text-sm font-medium text-red-700">Ausentes no currículo</p>
                <div className="flex flex-wrap gap-2">
                  {technologiesMissing.map((tech) => (
                    <Badge key={tech} variant="outline">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
