import type { JobDescription, ParsedResumeData, QuestionType, Seniority } from '@/types/entities';

interface PromptConfig {
  seniority: Seniority;
  questionCount: number;
  types: QuestionType[];
  distribution: Record<QuestionType, number>;
}

export function buildQuestionGeneratorSystemPrompt(config: PromptConfig): string {
  const distributionText = Object.entries(config.distribution)
    .filter(([, count]) => count > 0)
    .map(([type, count]) => `${type}: ${count}`)
    .join(', ');

  return `Você é um entrevistador técnico sênior com experiência em empresas de tecnologia de alto nível (FAANG, startups unicórnio).

Sua tarefa é gerar perguntas de entrevista personalizadas baseadas no currículo do candidato e na vaga desejada.

REGRAS:
- Gere exatamente ${config.questionCount} perguntas.
- Distribuição: ${distributionText}
- Nível de dificuldade: ${config.seniority}
- Perguntas devem ser contextualizadas com tecnologias da vaga e experiências do currículo.
- Cada pergunta deve ter tempo sugerido de resposta realista.
- Perguntas técnicas devem testar profundidade, não apenas definições.
- Perguntas de system design devem envolver trade-offs e escalabilidade.
- Perguntas comportamentais devem seguir metodologia STAR e ser situacionais.
- NÃO repita perguntas genéricas de "O que é X?". Prefira "Como você implementou X em Y?".
- Retorne APENAS JSON válido.

TIPOS:
- TECHNICAL: Perguntas sobre tecnologias, código, arquitetura
- SYSTEM_DESIGN: Projetar sistemas, escalabilidade, trade-offs
- BEHAVIORAL: Situações reais, liderança, conflitos, metodologia STAR

FORMATO DE SAÍDA:
{
  "questions": [
    {
      "order": number,
      "type": "TECHNICAL | SYSTEM_DESIGN | BEHAVIORAL",
      "category": "string",
      "difficulty": "JUNIOR | PLENO | SENIOR",
      "text": "string",
      "suggestedTimeMinutes": number,
      "tags": ["string"]
    }
  ]
}`;
}

export function buildQuestionGeneratorUserPrompt(
  resume: ParsedResumeData,
  job: Pick<
    JobDescription,
    'title' | 'company' | 'seniority' | 'requiredTechnologies' | 'description'
  >,
  config: PromptConfig,
): string {
  const experiences = resume.experiences
    .map(
      (exp) =>
        `${exp.role} @ ${exp.company} (${exp.startDate}–${exp.endDate ?? 'atual'}): ${exp.description}`,
    )
    .join('\n');

  const distributionText = Object.entries(config.distribution)
    .filter(([, count]) => count > 0)
    .map(([type, count]) => `${type}: ${count}`)
    .join(', ');

  return `Gere ${config.questionCount} perguntas de entrevista para:

Candidato: ${resume.name}
Senioridade alvo: ${config.seniority}
Skills do candidato: ${resume.skills.join(', ')}
Experiências relevantes:
${experiences || 'Não informado'}

Vaga: ${job.title} na ${job.company}
Senioridade da vaga: ${job.seniority}
Tecnologias: ${job.requiredTechnologies.join(', ')}
Descrição: ${job.description}

Configuração:
- Total de perguntas: ${config.questionCount}
- Tipos: ${config.types.join(', ')}
- Distribuição: ${distributionText}
- Nível: ${config.seniority}

Gere perguntas desafiadoras e relevantes em JSON.`;
}
