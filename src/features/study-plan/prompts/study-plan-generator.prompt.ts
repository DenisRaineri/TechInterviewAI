import type { Analysis, JobDescription, ParsedResumeData } from '@/types/entities';

export function buildStudyPlanSystemPrompt(durationWeeks: number): string {
  return `Você é um mentor de carreira em tecnologia especializado em preparação para entrevistas técnicas.

Sua tarefa é criar um plano de estudos personalizado de ${durationWeeks} semanas baseado nas lacunas identificadas na análise de compatibilidade.

REGRAS:
- Plano de exatamente ${durationWeeks} semanas.
- Cada semana deve ter 2-4 tópicos com foco temático claro.
- Priorize habilidades ausentes (habilidadesAusentes) e pontos fracos.
- Estime horas de estudo realistas (4-12h/semana).
- Prioridade: HIGH (crítico para vaga), MEDIUM (importante), LOW (diferencial).
- Inclua recursos quando possível (documentação oficial, artigos conhecidos).
- Progressão lógica: fundamentos → prática → system design → refinamento.
- IDs dos tópicos no formato "topic-{número}" únicos no plano.
- Retorne APENAS JSON válido.

FORMATO DE SAÍDA:
{
  "durationWeeks": number,
  "weeks": [
    {
      "week": number,
      "focus": "string",
      "topics": [
        {
          "id": "topic-{number}",
          "name": "string",
          "description": "string",
          "priority": "HIGH | MEDIUM | LOW",
          "estimatedHours": number,
          "resources": [
            {
              "type": "DOCUMENTATION | VIDEO | ARTICLE | COURSE | BOOK",
              "title": "string",
              "url": "string"
            }
          ]
        }
      ]
    }
  ]
}`;
}

export function buildStudyPlanUserPrompt(
  resume: ParsedResumeData,
  job: Pick<JobDescription, 'title' | 'company' | 'seniority' | 'requiredTechnologies'>,
  analysis: Pick<
    Analysis,
    | 'matchScore'
    | 'pontosFortes'
    | 'pontosFracos'
    | 'habilidadesAusentes'
    | 'recomendacoes'
  >,
  durationWeeks: number,
): string {
  return `Crie um plano de estudos de ${durationWeeks} semanas para:

Candidato: ${resume.name}
Skills atuais: ${resume.skills.join(', ')}
Vaga alvo: ${job.title} (${job.seniority}) na ${job.company}
Tecnologias exigidas: ${job.requiredTechnologies.join(', ')}

Análise de compatibilidade:
- Match Score: ${analysis.matchScore}%
- Pontos fortes: ${analysis.pontosFortes.join('; ')}
- Pontos fracos: ${analysis.pontosFracos.join('; ')}
- Habilidades ausentes: ${analysis.habilidadesAusentes.join('; ')}
- Recomendações: ${analysis.recomendacoes.join('; ')}

Gere o plano de estudos personalizado em JSON.`;
}
