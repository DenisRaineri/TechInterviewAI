# ENV — InterviewPilot

**Variáveis de Ambiente**

| Campo | Valor |
|---|---|
| Projeto | InterviewPilot |
| Versão | 1.0.0 |
| Data | 11/06/2026 |

---

## 1. Visão Geral

Este documento define todas as variáveis de ambiente necessárias para executar o InterviewPilot em cada ambiente. Variáveis prefixadas com `NEXT_PUBLIC_` são expostas ao browser e **não devem conter secrets**.

### Arquivos de Configuração

| Arquivo | Propósito | Commitado |
|---|---|---|
| `.env.example` | Template com todas as variáveis (sem valores) | Sim |
| `.env.local` | Desenvolvimento local | Não (.gitignore) |
| `.env.development` | Defaults de dev | Sim (sem secrets) |
| `.env.production` | Referência prod (sem secrets) | Sim |

---

## 2. Variáveis Completas

### 2.1 Aplicação

| Variável | Obrigatória | Default | Descrição |
|---|---|---|---|
| `NODE_ENV` | Sim | `development` | Ambiente Node.js |
| `NEXT_PUBLIC_APP_NAME` | Não | `InterviewPilot` | Nome exibido na UI |
| `NEXT_PUBLIC_APP_URL` | Sim | `http://localhost:3000` | URL base da aplicação |
| `NEXT_PUBLIC_APP_VERSION` | Não | `1.0.0` | Versão exibida no footer |
| `LOG_LEVEL` | Não | `info` | Nível de log: debug, info, warn, error |

### 2.2 AWS — Geral

| Variável | Obrigatória | Default | Descrição |
|---|---|---|---|
| `AWS_REGION` | Sim | `us-east-1` | Região AWS principal |
| `AWS_ACCESS_KEY_ID` | Dev only | — | Access key (dev local apenas) |
| `AWS_SECRET_ACCESS_KEY` | Dev only | — | Secret key (dev local apenas) |
| `AWS_SESSION_TOKEN` | Não | — | Session token (temp credentials) |

> **Produção:** Usar IAM Role (ECS Task Role / Amplify Service Role). Não definir access keys.

### 2.3 AWS Cognito

| Variável | Obrigatória | Default | Descrição |
|---|---|---|---|
| `NEXT_PUBLIC_COGNITO_USER_POOL_ID` | Sim | — | ID do User Pool |
| `NEXT_PUBLIC_COGNITO_CLIENT_ID` | Sim | — | ID do App Client |
| `NEXT_PUBLIC_COGNITO_REGION` | Sim | `us-east-1` | Região do Cognito |
| `NEXT_PUBLIC_COGNITO_DOMAIN` | Não | — | Domínio hosted UI (futuro) |
| `COGNITO_USER_POOL_ID` | Sim | — | Server-side User Pool ID |
| `COGNITO_CLIENT_ID` | Sim | — | Server-side Client ID |

### 2.4 Amazon S3

| Variável | Obrigatória | Default | Descrição |
|---|---|---|---|
| `S3_BUCKET_NAME` | Sim | — | Nome do bucket de currículos |
| `S3_REGION` | Não | `us-east-1` | Região do bucket |
| `S3_PRESIGNED_URL_EXPIRY` | Não | `900` | Expiração presigned URL (segundos) |
| `S3_MAX_FILE_SIZE_BYTES` | Não | `5242880` | Tamanho máximo upload (5MB) |

### 2.5 DynamoDB

| Variável | Obrigatória | Default | Descrição |
|---|---|---|---|
| `DYNAMODB_TABLE_NAME` | Sim | — | Nome da tabela InterviewPilot |
| `DYNAMODB_REGION` | Não | `us-east-1` | Região DynamoDB |
| `DYNAMODB_ENDPOINT` | Não | — | Endpoint local (DynamoDB Local dev) |

### 2.6 Amazon Bedrock

| Variável | Obrigatória | Default | Descrição |
|---|---|---|---|
| `BEDROCK_REGION` | Sim | `us-east-1` | Região Bedrock |
| `BEDROCK_MODEL_ID` | Sim | `anthropic.claude-sonnet-4-20250514-v1:0` | Model ID Claude |
| `BEDROCK_MAX_TOKENS` | Não | `4096` | Max tokens default |
| `BEDROCK_TEMPERATURE` | Não | `0.3` | Temperature default |
| `BEDROCK_TIMEOUT_MS` | Não | `30000` | Timeout invocação (ms) |
| `BEDROCK_MAX_RETRIES` | Não | `3` | Retries em caso de falha |

### 2.7 Amazon Textract

| Variável | Obrigatória | Default | Descrição |
|---|---|---|---|
| `TEXTRACT_REGION` | Não | `us-east-1` | Região Textract |
| `TEXTRACT_TIMEOUT_MS` | Não | `60000` | Timeout processamento (ms) |

### 2.8 Autenticação / Sessão

| Variável | Obrigatória | Default | Descrição |
|---|---|---|---|
| `JWT_SECRET` | Sim | — | Secret para validação JWT server-side |
| `JWT_ISSUER` | Não | — | Issuer URL Cognito |
| `SESSION_MAX_AGE` | Não | `86400` | Max age sessão (segundos) |
| `REFRESH_TOKEN_MAX_AGE` | Não | `2592000` | Max age refresh token (30 dias) |

### 2.9 Rate Limiting

| Variável | Obrigatória | Default | Descrição |
|---|---|---|---|
| `RATE_LIMIT_MAX_REQUESTS` | Não | `100` | Max requests por janela |
| `RATE_LIMIT_WINDOW_MS` | Não | `60000` | Janela rate limit (ms) |
| `RATE_LIMIT_AI_MAX_REQUESTS` | Não | `10` | Max requests IA por janela |
| `RATE_LIMIT_AI_WINDOW_MS` | Não | `60000` | Janela rate limit IA (ms) |

### 2.10 Observabilidade

| Variável | Obrigatória | Default | Descrição |
|---|---|---|---|
| `LOG_GROUP_NAME` | Não | `/interviewpilot/dev/application` | CloudWatch Log Group |
| `METRICS_NAMESPACE` | Não | `InterviewPilot` | CloudWatch Metrics namespace |
| `ENABLE_STRUCTURED_LOGS` | Não | `true` | Habilitar logs JSON |
| `ENABLE_XRAY` | Não | `false` | Habilitar AWS X-Ray tracing |

---

## 3. Arquivo `.env.example`

```bash
# ===========================================
# InterviewPilot — Environment Variables
# Copy to .env.local and fill in values
# ===========================================

# --- Application ---
NODE_ENV=development
NEXT_PUBLIC_APP_NAME=InterviewPilot
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_VERSION=1.0.0
LOG_LEVEL=debug

# --- AWS General ---
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=

# --- AWS Cognito ---
NEXT_PUBLIC_COGNITO_USER_POOL_ID=
NEXT_PUBLIC_COGNITO_CLIENT_ID=
NEXT_PUBLIC_COGNITO_REGION=us-east-1
NEXT_PUBLIC_COGNITO_DOMAIN=
COGNITO_USER_POOL_ID=
COGNITO_CLIENT_ID=

# --- Amazon S3 ---
S3_BUCKET_NAME=
S3_REGION=us-east-1
S3_PRESIGNED_URL_EXPIRY=900
S3_MAX_FILE_SIZE_BYTES=5242880

# --- DynamoDB ---
DYNAMODB_TABLE_NAME=InterviewPilot-dev
DYNAMODB_REGION=us-east-1
# DYNAMODB_ENDPOINT=http://localhost:8000  # Uncomment for DynamoDB Local

# --- Amazon Bedrock ---
BEDROCK_REGION=us-east-1
BEDROCK_MODEL_ID=anthropic.claude-sonnet-4-20250514-v1:0
BEDROCK_MAX_TOKENS=4096
BEDROCK_TEMPERATURE=0.3
BEDROCK_TIMEOUT_MS=30000
BEDROCK_MAX_RETRIES=3

# --- Amazon Textract ---
TEXTRACT_REGION=us-east-1
TEXTRACT_TIMEOUT_MS=60000

# --- Auth / Session ---
JWT_SECRET=
JWT_ISSUER=
SESSION_MAX_AGE=86400
REFRESH_TOKEN_MAX_AGE=2592000

# --- Rate Limiting ---
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_AI_MAX_REQUESTS=10
RATE_LIMIT_AI_WINDOW_MS=60000

# --- Observability ---
LOG_GROUP_NAME=/interviewpilot/dev/application
METRICS_NAMESPACE=InterviewPilot
ENABLE_STRUCTURED_LOGS=true
ENABLE_XRAY=false
```

---

## 4. Configuração por Ambiente

### 4.1 Development (Local)

```bash
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
LOG_LEVEL=debug
DYNAMODB_TABLE_NAME=InterviewPilot-dev
# Usar AWS credentials locais (~/.aws/credentials)
# Ou DynamoDB Local: DYNAMODB_ENDPOINT=http://localhost:8000
```

### 4.2 Staging

```bash
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://staging.interviewpilot.com
LOG_LEVEL=info
DYNAMODB_TABLE_NAME=InterviewPilot-staging
S3_BUCKET_NAME=interviewpilot-staging-resumes-ACCOUNT_ID
# IAM Role via Amplify/ECS — sem access keys
```

### 4.3 Production

```bash
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://app.interviewpilot.com
LOG_LEVEL=warn
DYNAMODB_TABLE_NAME=InterviewPilot-prod
S3_BUCKET_NAME=interviewpilot-prod-resumes-ACCOUNT_ID
ENABLE_XRAY=true
# IAM Role via Amplify/ECS — sem access keys
# Secrets via AWS Secrets Manager
```

---

## 5. Validação de Variáveis

```typescript
// src/lib/env.ts
import { z } from 'zod';

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  AWS_REGION: z.string().default('us-east-1'),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  COGNITO_USER_POOL_ID: z.string().min(1),
  COGNITO_CLIENT_ID: z.string().min(1),
  S3_BUCKET_NAME: z.string().min(1),
  S3_PRESIGNED_URL_EXPIRY: z.coerce.number().default(900),
  S3_MAX_FILE_SIZE_BYTES: z.coerce.number().default(5242880),
  DYNAMODB_TABLE_NAME: z.string().min(1),
  DYNAMODB_ENDPOINT: z.string().url().optional(),
  BEDROCK_REGION: z.string().default('us-east-1'),
  BEDROCK_MODEL_ID: z.string().min(1),
  BEDROCK_MAX_TOKENS: z.coerce.number().default(4096),
  BEDROCK_TEMPERATURE: z.coerce.number().min(0).max(1).default(0.3),
  BEDROCK_TIMEOUT_MS: z.coerce.number().default(30000),
  BEDROCK_MAX_RETRIES: z.coerce.number().default(3),
  TEXTRACT_REGION: z.string().default('us-east-1'),
  JWT_SECRET: z.string().min(32),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  RATE_LIMIT_MAX_REQUESTS: z.coerce.number().default(100),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().default(60000),
  METRICS_NAMESPACE: z.string().default('InterviewPilot'),
  ENABLE_STRUCTURED_LOGS: z.coerce.boolean().default(true),
});

const clientEnvSchema = z.object({
  NEXT_PUBLIC_APP_NAME: z.string().default('InterviewPilot'),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_APP_VERSION: z.string().default('1.0.0'),
  NEXT_PUBLIC_COGNITO_USER_POOL_ID: z.string().min(1),
  NEXT_PUBLIC_COGNITO_CLIENT_ID: z.string().min(1),
  NEXT_PUBLIC_COGNITO_REGION: z.string().default('us-east-1'),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;
export type ClientEnv = z.infer<typeof clientEnvSchema>;

export function validateServerEnv(): ServerEnv {
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('Invalid server environment variables:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid server environment variables');
  }
  return parsed.data;
}

export function validateClientEnv(): ClientEnv {
  const parsed = clientEnvSchema.safeParse({
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_APP_VERSION: process.env.NEXT_PUBLIC_APP_VERSION,
    NEXT_PUBLIC_COGNITO_USER_POOL_ID: process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID,
    NEXT_PUBLIC_COGNITO_CLIENT_ID: process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID,
    NEXT_PUBLIC_COGNITO_REGION: process.env.NEXT_PUBLIC_COGNITO_REGION,
  });
  if (!parsed.success) {
    console.error('Invalid client environment variables:', parsed.error.flatten().fieldErrors);
    throw new Error('Invalid client environment variables');
  }
  return parsed.data;
}
```

---

## 6. Secrets Manager (Produção)

Variáveis sensíveis em produção devem ser armazenadas no **AWS Secrets Manager**:

| Secret Name | Variáveis Contidas |
|---|---|
| `interviewpilot/prod/jwt` | `JWT_SECRET` |
| `interviewpilot/prod/cognito` | `COGNITO_CLIENT_ID` (se secret client) |

### Rotação

| Secret | Frequência | Método |
|---|---|---|
| JWT_SECRET | 90 dias | Manual ou Lambda rotation |
| Cognito credentials | N/A | Managed by Cognito |

---

## 7. Segurança

### Regras

1. **Nunca** commitar `.env.local` ou arquivos com secrets
2. **Nunca** expor `AWS_SECRET_ACCESS_KEY`, `JWT_SECRET` via `NEXT_PUBLIC_`
3. Usar IAM Roles em produção (não access keys)
4. Rotacionar secrets a cada 90 dias
5. Auditar acessos via CloudTrail

### `.gitignore` Relevante

```gitignore
# Environment
.env
.env.local
.env.*.local

# AWS
.aws/

# Secrets
*.pem
*.key
```

---

## 8. Setup Local — Passo a Passo

```bash
# 1. Copiar template
cp .env.example .env.local

# 2. Deploy infra dev (obter outputs CDK)
cd infrastructure/cdk
npm install
npx cdk deploy --all -c environment=dev

# 3. Preencher outputs no .env.local
# UserPoolId, ClientId, BucketName, TableName

# 4. Configurar AWS credentials
aws configure
# ou export AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY

# 5. Gerar JWT secret
openssl rand -base64 32

# 6. Validar
npm run dev
# Acessar http://localhost:3000/api/health
```

---

## Histórico de Revisões

| Versão | Data | Autor | Alterações |
|---|---|---|---|
| 1.0.0 | 11/06/2026 | Equipe | Versão inicial |
