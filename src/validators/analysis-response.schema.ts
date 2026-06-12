import { z } from 'zod';

export const analysisResponseSchema = z.object({
  matchScore: z.number().min(0).max(100),
  pontosFortes: z.array(z.string()).min(1),
  pontosFracos: z.array(z.string()).min(1),
  habilidadesAusentes: z.array(z.string()),
  recomendacoes: z.array(z.string()).min(1),
  technologiesPresent: z.array(z.string()),
  technologiesMissing: z.array(z.string()),
});

export type AnalysisResponse = z.infer<typeof analysisResponseSchema>;
