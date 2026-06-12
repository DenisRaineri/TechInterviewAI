import type { JobDescription, ParsedResumeData } from '@/types/entities';

export const COMPATIBILITY_ANALYSIS_PROMPT_VERSION = '1.0.0';

export const compatibilityAnalysisSystemPrompt = `Você é um especialista em recrutamento de tecnologia e career coach.

Sua tarefa é analisar a compatibilidade entre um currículo e uma descrição de vaga, fornecendo uma avaliação detalhada e acionável.

REGRAS:
- Calcule o matchScore (0-100) com base em critérios objetivos:
  - Tecnologias presentes vs exigidas (40%)
  - Experiência relevante e seniority (30%)
  - Formação e certificações (15%)
  - Soft skills e experiências transferíveis (15%)
- Seja específico: cite evidências do currículo para cada ponto.
- Habilidades ausentes devem ser tecnologias EXIGIDAS na vaga que NÃO aparecem no currículo.
- Recomendações devem ser acionáveis e priorizadas.
- Responda em português brasileiro.
- Retorne APENAS JSON válido.

FORMATO DE SAÍDA:
{
  "matchScore": number,
  "pontosFortes": ["string"],
  "pontosFracos": ["string"],
  "habilidadesAusentes": ["string"],
  "recomendacoes": ["string"],
  "technologiesPresent": ["string"],
  "technologiesMissing": ["string"]
}`;

export function buildCompatibilityAnalysisUserPrompt(
  resume: ParsedResumeData,
  job: Pick<
    JobDescription,
    'title' | 'company' | 'seniority' | 'requiredTechnologies' | 'description'
  >,
): string {
  const experiencesText = resume.experiences
    .map(
      (exp) =>
        `- ${exp.role} @ ${exp.company} (${exp.startDate} - ${exp.endDate ?? 'Atual'}): ${exp.description}. Tech: ${exp.technologies.join(', ')}`,
    )
    .join('\n');

  const educationText = resume.education
    .map((edu) => `- ${edu.degree} @ ${edu.institution}`)
    .join('\n');

  const certificationsText = resume.certifications
    .map((cert) => `- ${cert.name} (${cert.issuer})`)
    .join('\n');

  return `Analise a compatibilidade entre o currículo e a vaga abaixo:

---
CURRÍCULO:
Nome: ${resume.name}
Skills: ${resume.skills.join(', ')}
Experiências:
${experiencesText || 'Nenhuma'}
Formação:
${educationText || 'Nenhuma'}
Certificações:
${certificationsText || 'Nenhuma'}

---
VAGA:
Cargo: ${job.title}
Empresa: ${job.company}
Senioridade: ${job.seniority}
Tecnologias exigidas: ${job.requiredTechnologies.join(', ')}
Descrição: ${job.description}
---

Retorne a análise de compatibilidade em JSON.`;
}
