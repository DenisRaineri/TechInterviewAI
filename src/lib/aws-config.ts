import { getServerEnv, requireResumeEnv } from '@/lib/env';

function getAwsCredentials() {
  const env = getServerEnv();
  if (env.AWS_ACCESS_KEY_ID && env.AWS_SECRET_ACCESS_KEY) {
    return {
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
    };
  }
  return undefined;
}

export function getS3Config() {
  const env = requireResumeEnv();
  return {
    region: env.S3_REGION,
    bucket: env.S3_BUCKET_NAME,
    presignedUrlExpiry: env.S3_PRESIGNED_URL_EXPIRY,
    maxFileSizeBytes: env.S3_MAX_FILE_SIZE_BYTES,
    credentials: getAwsCredentials(),
  };
}

export function getTextractConfig() {
  const env = requireResumeEnv();
  return {
    region: env.TEXTRACT_REGION,
    timeoutMs: env.TEXTRACT_TIMEOUT_MS,
    credentials: getAwsCredentials(),
  };
}

export function getBedrockConfig() {
  const env = requireResumeEnv();
  return {
    region: env.BEDROCK_REGION,
    modelId: env.BEDROCK_MODEL_ID,
    maxTokens: env.BEDROCK_MAX_TOKENS,
    temperature: env.BEDROCK_TEMPERATURE,
    timeoutMs: env.BEDROCK_TIMEOUT_MS,
    credentials: getAwsCredentials(),
  };
}

export function buildResumeS3Key(userId: string, resumeId: string): string {
  return `resumes/${userId}/${resumeId}.pdf`;
}
