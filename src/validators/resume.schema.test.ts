import { describe, expect, it } from 'vitest';
import { uploadUrlSchema, parsedResumeDataSchema } from '@/validators/resume.schema';

describe('resume validators', () => {
  it('validates upload url input', () => {
    const result = uploadUrlSchema.safeParse({
      fileName: 'curriculo.pdf',
      fileSizeBytes: 1024,
      mimeType: 'application/pdf',
    });

    expect(result.success).toBe(true);
  });

  it('rejects non-pdf files', () => {
    const result = uploadUrlSchema.safeParse({
      fileName: 'curriculo.docx',
      fileSizeBytes: 1024,
      mimeType: 'application/pdf',
    });

    expect(result.success).toBe(false);
  });

  it('rejects files over 5MB', () => {
    const result = uploadUrlSchema.safeParse({
      fileName: 'curriculo.pdf',
      fileSizeBytes: 6 * 1024 * 1024,
      mimeType: 'application/pdf',
    });

    expect(result.success).toBe(false);
  });

  it('validates parsed resume data', () => {
    const result = parsedResumeDataSchema.safeParse({
      name: 'Lucas Silva',
      email: 'lucas@email.com',
      phone: null,
      summary: 'Desenvolvedor Full Stack',
      experiences: [],
      education: [],
      skills: ['Node.js', 'React'],
      certifications: [],
    });

    expect(result.success).toBe(true);
  });
});
