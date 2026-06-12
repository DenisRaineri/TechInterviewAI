import { z } from 'zod';

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  AWS_REGION: z.string().default('us-east-1'),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  COGNITO_USER_POOL_ID: z.string().min(1).optional(),
  COGNITO_CLIENT_ID: z.string().min(1).optional(),
  DYNAMODB_TABLE_NAME: z.string().min(1).optional(),
  DYNAMODB_ENDPOINT: z.string().url().optional(),
  S3_BUCKET_NAME: z.string().min(1).optional(),
  S3_REGION: z.string().default('us-east-1'),
  S3_PRESIGNED_URL_EXPIRY: z.coerce.number().default(900),
  S3_MAX_FILE_SIZE_BYTES: z.coerce.number().default(5242880),
  BEDROCK_REGION: z.string().default('us-east-1'),
  BEDROCK_MODEL_ID: z.string().default('anthropic.claude-sonnet-4-20250514-v1:0'),
  BEDROCK_MAX_TOKENS: z.coerce.number().default(4096),
  BEDROCK_TEMPERATURE: z.coerce.number().min(0).max(1).default(0.3),
  BEDROCK_TIMEOUT_MS: z.coerce.number().default(30000),
  TEXTRACT_REGION: z.string().default('us-east-1'),
  TEXTRACT_TIMEOUT_MS: z.coerce.number().default(60000),
  MOCK_AUTH: z.string().optional(),
  MOCK_SERVICES: z.string().optional(),
  JWT_SECRET: z.string().min(32).optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  SESSION_MAX_AGE: z.coerce.number().default(86400),
  REFRESH_TOKEN_MAX_AGE: z.coerce.number().default(2592000),
});

const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().default('InterviewPilot'),
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NEXT_PUBLIC_COGNITO_USER_POOL_ID: z.string().min(1).optional(),
  NEXT_PUBLIC_COGNITO_CLIENT_ID: z.string().min(1).optional(),
  NEXT_PUBLIC_COGNITO_REGION: z.string().default('us-east-1'),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type ClientEnv = z.infer<typeof clientEnvSchema>;

let cachedServerEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cachedServerEnv) return cachedServerEnv;

  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    throw new Error(`Invalid server environment variables: ${JSON.stringify(errors)}`);
  }

  cachedServerEnv = parsed.data;
  return cachedServerEnv;
}

export function requireResumeEnv(): Required<
  Pick<
    ServerEnv,
    | 'COGNITO_USER_POOL_ID'
    | 'COGNITO_CLIENT_ID'
    | 'DYNAMODB_TABLE_NAME'
    | 'S3_BUCKET_NAME'
    | 'BEDROCK_MODEL_ID'
  >
> &
  ServerEnv {
  const env = getServerEnv();

  if (
    !env.COGNITO_USER_POOL_ID ||
    !env.COGNITO_CLIENT_ID ||
    !env.DYNAMODB_TABLE_NAME ||
    !env.S3_BUCKET_NAME ||
    !env.BEDROCK_MODEL_ID
  ) {
    throw new Error(
      'Missing required environment variables for resume processing: COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID, DYNAMODB_TABLE_NAME, S3_BUCKET_NAME, BEDROCK_MODEL_ID',
    );
  }

  return env as Required<
    Pick<
      ServerEnv,
      | 'COGNITO_USER_POOL_ID'
      | 'COGNITO_CLIENT_ID'
      | 'DYNAMODB_TABLE_NAME'
      | 'S3_BUCKET_NAME'
      | 'BEDROCK_MODEL_ID'
    >
  > &
    ServerEnv;
}

export function requireServerEnv(): Required<
  Pick<ServerEnv, 'COGNITO_USER_POOL_ID' | 'COGNITO_CLIENT_ID' | 'DYNAMODB_TABLE_NAME'>
> &
  ServerEnv {
  const env = getServerEnv();

  if (!env.COGNITO_USER_POOL_ID || !env.COGNITO_CLIENT_ID || !env.DYNAMODB_TABLE_NAME) {
    throw new Error(
      'Missing required environment variables: COGNITO_USER_POOL_ID, COGNITO_CLIENT_ID, DYNAMODB_TABLE_NAME',
    );
  }

  return env as Required<
    Pick<ServerEnv, 'COGNITO_USER_POOL_ID' | 'COGNITO_CLIENT_ID' | 'DYNAMODB_TABLE_NAME'>
  > &
    ServerEnv;
}

export function getClientEnv(): ClientEnv {
  const parsed = clientEnvSchema.safeParse({
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_COGNITO_USER_POOL_ID: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID,
    NEXT_PUBLIC_COGNITO_CLIENT_ID: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
    NEXT_PUBLIC_COGNITO_REGION: process.env.NEXT_PUBLIC_COGNITO_REGION,
  });

  if (!parsed.success) {
    throw new Error('Invalid client environment variables');
  }

  return parsed.data;
}

export function getCognitoJwksUrl(): string {
  const env = requireServerEnv();
  return `https://cognito-idp.${env.AWS_REGION}.amazonaws.com/${env.COGNITO_USER_POOL_ID}/.well-known/jwks.json`;
}

export function getCognitoIssuer(): string {
  const env = requireServerEnv();
  return `https://cognito-idp.${env.AWS_REGION}.amazonaws.com/${env.COGNITO_USER_POOL_ID}`;
}
