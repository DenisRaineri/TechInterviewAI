# Runbook Operacional — InterviewPilot

Guia para deploy, rollback e resposta a incidentes.

## Contatos e ambientes

| Ambiente | URL | CDK context |
|---|---|---|
| dev | `http://localhost:3000` | `-c environment=dev` |
| staging | `https://staging.interviewpilot.com` | `-c environment=staging` |
| prod | `https://app.interviewpilot.com` | `-c environment=prod` |

## Deploy

### Infraestrutura (CDK)

```bash
cd infrastructure/cdk
npm ci
npx cdk bootstrap   # primeira vez por conta/região

# Dev
npx cdk deploy --all -c environment=dev

# Staging
npx cdk deploy --all -c environment=staging --require-approval never

# Prod (requer aprovação manual no CI ou localmente)
npx cdk deploy --all -c environment=prod -c alertEmail=alerts@empresa.com --require-approval broadening
```

### Aplicação (Amplify Hosting)

1. Conecte o repositório GitHub ao AWS Amplify
2. Use o `amplify.yml` na raiz do projeto
3. Configure variáveis de ambiente (ver `docs/ENV.md` e `.env.example`)
4. Domínio customizado: Route 53 + ACM no console Amplify

### CI/CD (GitHub Actions)

- **Test:** push/PR em `main` ou `develop` — lint, type-check, unit tests, build, CDK synth, E2E
- **Deploy staging:** push em `main` — CDK staging (requer `AWS_ROLE_ARN` secret)
- **Deploy prod:** release publicada — CDK prod (requer secrets `AWS_ROLE_ARN`, `ALERT_EMAIL`)

## Rollback

### Aplicação (Amplify)

1. Amplify Console → App → Deployments
2. Selecione deploy anterior estável → **Redeploy this version**

### Infraestrutura (CDK)

```bash
cd infrastructure/cdk
git checkout <commit-estavel>
npx cdk deploy --all -c environment=prod --require-approval broadening
```

### DynamoDB (corrupção de dados)

1. AWS Console → DynamoDB → Tables → `InterviewPilot-prod`
2. **Backups** → Point-in-time recovery → Restore to new table
3. Atualize `DYNAMODB_TABLE_NAME` ou migre dados para tabela original

## Health check

```bash
curl -s https://app.interviewpilot.com/api/health | jq
```

Resposta esperada: `status: "healthy"` com todos os serviços `configured`.

## Alarmes CloudWatch

| Alarme | Threshold | Ação |
|---|---|---|
| Error rate | > 10 erros / 5 min | SNS → email |
| P99 latency | > 10s / 5 min | SNS → email |

Dashboard: `InterviewPilot-{environment}` no console CloudWatch.

## Incident response

### Error rate elevado

1. Verificar logs estruturados (JSON) no CloudWatch Log Group `/interviewpilot/{env}/application`
2. Identificar action com falhas via campo `action` no log
3. Verificar status Bedrock, DynamoDB e Cognito na região `us-east-1`
4. Rollback da aplicação se deploy recente

### Bedrock throttling

1. Reduzir `RATE_LIMIT_AI_MAX_REQUESTS` temporariamente
2. Verificar quotas Bedrock na conta AWS
3. Considerar retry com backoff (já configurado via `BEDROCK_MAX_RETRIES`)

### Cognito indisponível

1. Verificar status AWS Service Health
2. Confirmar callback URLs e client ID nas variáveis de ambiente
3. Usuários não conseguem login — comunicar indisponibilidade

## Segurança (OWASP checklist resumido)

- [x] Validação de input com Zod em todas as APIs
- [x] Auth JWT via Cognito + cookies HttpOnly
- [x] Rate limiting (geral + rotas IA)
- [x] Security headers (HSTS, X-Frame-Options, etc.)
- [x] S3 bucket privado + presigned URLs
- [x] DynamoDB encryption at rest
- [x] IAM least privilege (roles por serviço no deploy)
- [ ] WAF — configurar manualmente no CloudFront/Amplify (prod)

## Load test

```bash
# Requer k6 instalado: https://k6.io
k6 run scripts/load/health.k6.js
k6 run -e BASE_URL=https://staging.interviewpilot.com scripts/load/health.k6.js
```

Thresholds: error rate < 5%, P95 < 2s.

## Backup verification (prod)

- DynamoDB PITR habilitado automaticamente em `environment=prod`
- S3 versioning habilitado em prod
- Verificar mensalmente: restore de teste em ambiente dev

## Onboarding desenvolvedor

Ver [README.md](../README.md) para setup local completo.
