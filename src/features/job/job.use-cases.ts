import { randomUUID } from 'crypto';
import { jobRepository, toJobResponse } from '@/repositories/job.repository';
import { DomainError } from '@/utils/domain-error';
import type { CreateJobInput, UpdateJobInput } from '@/validators/job.schema';

export async function createJobUseCase(userId: string, input: CreateJobInput) {
  const jobId = randomUUID();

  const job = await jobRepository.create({
    jobId,
    userId,
    ...input,
  });

  return toJobResponse(job);
}

export async function listJobsUseCase(userId: string) {
  const jobs = await jobRepository.findByUser(userId);
  return jobs.map(toJobResponse);
}

export async function getJobUseCase(userId: string, jobId: string) {
  const job = await jobRepository.findById(userId, jobId);

  if (!job || !job.isActive) {
    throw new DomainError('Vaga não encontrada', 'NOT_FOUND', 404);
  }

  return toJobResponse(job);
}

export async function updateJobUseCase(userId: string, jobId: string, input: UpdateJobInput) {
  const job = await jobRepository.findById(userId, jobId);

  if (!job || !job.isActive) {
    throw new DomainError('Vaga não encontrada', 'NOT_FOUND', 404);
  }

  const updated = await jobRepository.update(userId, jobId, input);
  return toJobResponse(updated);
}

export async function deleteJobUseCase(userId: string, jobId: string) {
  const job = await jobRepository.findById(userId, jobId);

  if (!job) {
    throw new DomainError('Vaga não encontrada', 'NOT_FOUND', 404);
  }

  await jobRepository.softDelete(userId, jobId);
  return { message: 'Vaga removida com sucesso' };
}
