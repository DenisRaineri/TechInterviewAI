'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ParsedResumeData } from '@/types/entities';

interface ResumePreviewProps {
  parsedData: ParsedResumeData;
}

export function ResumePreview({ parsedData }: ResumePreviewProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{parsedData.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          {parsedData.email && <p>Email: {parsedData.email}</p>}
          {parsedData.phone && <p>Telefone: {parsedData.phone}</p>}
          {parsedData.summary && <p>{parsedData.summary}</p>}
        </CardContent>
      </Card>

      {parsedData.skills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Competências</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {parsedData.skills.map((skill) => (
              <Badge key={skill} variant="secondary">
                {skill}
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}

      {parsedData.experiences.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Experiências</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {parsedData.experiences.map((exp, index) => (
              <div key={`${exp.company}-${index}`} className="border-b pb-4 last:border-0 last:pb-0">
                <p className="font-medium">{exp.role}</p>
                <p className="text-sm text-muted-foreground">{exp.company}</p>
                <p className="text-xs text-muted-foreground">
                  {exp.startDate} — {exp.endDate ?? 'Atual'}
                </p>
                <p className="mt-2 text-sm">{exp.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {parsedData.education.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Formação</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {parsedData.education.map((edu, index) => (
              <div key={`${edu.institution}-${index}`}>
                <p className="font-medium">{edu.degree}</p>
                <p className="text-sm text-muted-foreground">{edu.institution}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
