import { randomUUID } from 'crypto';
import { invokeClaude } from '@/services/bedrock.service';
import {
  deleteObject,
  generateUploadPresignedUrl,
  getBucketName,
  verifyObjectExists,
} from '@/services/s3.service';
import { extractTextFromPdf } from '@/services/textract.service';
import {
  resumeRepository,
  toResumeResponse,
} from '@/repositories/resume.repository';
import {
  buildResumeParserUserPrompt,
  resumeParserSystemPrompt,
} from '@/features/resume/prompts/resume-parser.prompt';
import { parseAIResponse } from '@/utils/parse-ai-response';
import { logger } from '@/utils/logger';
import { buildResumeS3Key } from '@/lib/aws-config';
import type { ParsedResumeData } from '@/types/entities';
import type {
  ProcessResumeInput,
  UpdateResumeInput,
  UploadUrlInput,
} from '@/validators/resume.schema';
import { parsedResumeDataSchema } from '@/validators/resume.schema';

export class ResumeError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly statusCode = 400,
  ) {
    super(message);
    this.name = 'ResumeError';
  }
}

export async function createUploadUrlUseCase(userId: string, input: UploadUrlInput) {
  await resumeRepository.deactivateAllForUser(userId);

  const resumeId = randomUUID();
  const s3Key = buildResumeS3Key(userId, resumeId);

  await resumeRepository.create({
    resumeId,
    userId,
    fileName: input.fileName,
    s3Key,
    s3Bucket: getBucketName(),
    fileSizeBytes: input.fileSizeBytes,
    mimeType: input.mimeType,
  });

  const { uploadUrl, expiresAt } = await generateUploadPresignedUrl({
    userId,
    resumeId,
    contentType: input.mimeType,
  });

  return {
    uploadUrl,
    s3Key,
    resumeId,
    expiresAt,
  };
}

export async function processResumeUseCase(userId: string, input: ProcessResumeInput) {
  const resume = await resumeRepository.findById(userId, input.resumeId);

  if (!resume) {
    throw new ResumeError('Currículo não encontrado', 'NOT_FOUND', 404);
  }

  const expectedKey = buildResumeS3Key(userId, input.resumeId);
  if (resume.s3Key !== input.s3Key || input.s3Key !== expectedKey) {
    throw new ResumeError('Chave S3 inválida', 'VALIDATION_ERROR', 400);
  }

  const exists = await verifyObjectExists(input.s3Key);
  if (!exists) {
    throw new ResumeError('Arquivo não encontrado no S3. Faça o upload primeiro.', 'NOT_FOUND', 404);
  }

  await resumeRepository.updateStatus(userId, input.resumeId, 'PROCESSING');

  return {
    resumeId: input.resumeId,
    status: 'PROCESSING' as const,
    message: 'Currículo em processamento. Consulte GET /api/resume/:id para status.',
  };
}

export async function runResumeProcessingPipeline(userId: string, resumeId: string) {
  try {
    await resumeRepository.updateStatus(userId, resumeId, 'PROCESSING');

    const rawText = await extractTextFromPdf(buildResumeS3Key(userId, resumeId));

    const aiResponse = await invokeClaude({
      systemPrompt: resumeParserSystemPrompt,
      userPrompt: buildResumeParserUserPrompt(rawText),
      maxTokens: 4096,
      temperature: 0.1,
    });

    const parsed = parseAIResponse<ParsedResumeData>(aiResponse);
    const validated = parsedResumeDataSchema.parse(parsed);

    await resumeRepository.updateStatus(userId, resumeId, 'PARSED', {
      rawText,
      parsedData: validated,
    });

    logger.info('Resume processed successfully', {
      action: 'resume.process',
      userId,
      metadata: { resumeId },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erro ao processar currículo';

    await resumeRepository.updateStatus(userId, resumeId, 'ERROR', {
      errorMessage: message,
    });

    logger.error('Resume processing failed', {
      action: 'resume.process',
      userId,
      metadata: { resumeId, error: message },
    });
  }
}

export async function listResumesUseCase(userId: string) {
  const resumes = await resumeRepository.findByUser(userId);
  return resumes.map(toResumeResponse);
}

export async function getResumeUseCase(userId: string, resumeId: string) {
  const resume = await resumeRepository.findById(userId, resumeId);

  if (!resume || !resume.isActive) {
    throw new ResumeError('Currículo não encontrado', 'NOT_FOUND', 404);
  }

  return toResumeResponse(resume);
}

export async function updateResumeUseCase(
  userId: string,
  resumeId: string,
  input: UpdateResumeInput,
) {
  const resume = await resumeRepository.findById(userId, resumeId);

  if (!resume || !resume.isActive) {
    throw new ResumeError('Currículo não encontrado', 'NOT_FOUND', 404);
  }

  if (!input.parsedData) {
    throw new ResumeError('Nenhum dado para atualizar', 'VALIDATION_ERROR', 400);
  }

  const merged = parsedResumeDataSchema.parse({
    ...resume.parsedData,
    ...input.parsedData,
  });

  const updated = await resumeRepository.updateParsedData(userId, resumeId, merged);
  return toResumeResponse(updated);
}

export async function deleteResumeUseCase(userId: string, resumeId: string) {
  const resume = await resumeRepository.findById(userId, resumeId);

  if (!resume) {
    throw new ResumeError('Currículo não encontrado', 'NOT_FOUND', 404);
  }

  await resumeRepository.softDelete(userId, resumeId);

  try {
    await deleteObject(resume.s3Key);
  } catch {
    logger.warn('Failed to delete S3 object', {
      action: 'resume.delete',
      userId,
      metadata: { resumeId, s3Key: resume.s3Key },
    });
  }

  return { message: 'Currículo removido com sucesso' };
}

export { ResumeError as ResumeUseCaseError };
