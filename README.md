# InterviewPilot

Plataforma SaaS de preparação para entrevistas técnicas com Inteligência Artificial.

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | Next.js 16 (App Router), TypeScript, TailwindCSS v4, shadcn/ui |
| Backend | Next.js Route Handlers |
| Auth | AWS Cognito (prod) / JWT local (dev) |
| Banco de dados | DynamoDB — Single Table Design |
| Storage | Amazon S3 |
| IA | Amazon Bedrock — Claude Sonnet |
| Infraestrutura | AWS CDK + Amplify Hosting |
| CI/CD | GitHub Actions |
| Testes E2E | Playwright |

---

## Rodando localmente (sem AWS)

> Nenhuma conta AWS é necessária. O modo mock simula todos os serviços.

### Pré-requisitos

- [Node.js 20+](https://nodejs.org/)
- [Docker Desktop](https://docs.docker.com/get-docker/) (para o DynamoDB Local)

---

### Passo 1 — Clonar e instalar dependências

```bash
git clone <url-do-repo>
cd TechInterviewAI
npm install
```

---

### Passo 2 — Configurar variáveis de ambiente

```bash
cp .env.local.dev .env.local
```

O arquivo `.env.local.dev` já vem pré-configurado com:

```
MOCK_AUTH=true       → login funciona com qualquer email/senha
MOCK_SERVICES=true   → Bedrock, Textract e S3 são simulados
DYNAMODB_ENDPOINT=http://localhost:8000  → DynamoDB Local
```

Não é necessário editar nada para rodar localmente.

---

### Passo 3 — Iniciar o DynamoDB Local

Abra o Docker Desktop e depois execute:

```bash
npm run db:up
```

Aguarde alguns segundos até o container subir. Você pode verificar com:

```bash
curl http://localhost:8000
# Resposta: {"__type": ... }
```

---

### Passo 4 — Popular o banco com dados de exemplo

```bash
npm run seed
```

Isso cria a tabela e insere dados realistas prontos para uso:

| Dado | Detalhe |
|---|---|
| Usuário | `dev@interviewpilot.local` |
| Currículo | João da Silva — Senior Full Stack (status: PARSED) |
| Vaga 1 | Senior Full Stack Engineer @ Fintech Acme Corp |
| Vaga 2 | Backend Engineer @ DataStream Ltda |
| Análise | Compatibilidade 82% — currículo vs. Vaga 1 |
| Sessão de entrevista | 5 perguntas respondidas, score final: 76/100 |
| Feedback | Avaliação completa com pontos fortes e melhorias |
| Plano de estudos | 4 semanas — Kafka, Terraform, Observabilidade, Go |

---

### Passo 5 — Iniciar o servidor

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

---

### Passo 6 — Fazer login

```
Email:  dev@interviewpilot.local   (ou qualquer outro email)
Senha:  qualquer
```

Com `MOCK_AUTH=true`, o sistema aceita qualquer credencial e cria uma sessão JWT local.

---

### Explorando as funcionalidades

Após o login você verá o dashboard com todos os dados do seed. Pode:

- Ver o currículo parseado e as vagas cadastradas
- Ver a análise de compatibilidade já gerada
- Criar uma nova sessão de entrevista (as perguntas serão geradas por mock)
- Ver a sessão completa com feedback e avaliação
- Explorar o plano de estudos de 4 semanas
- Fazer upload de um novo currículo (o upload vai para um endpoint local mock)

---

### Setup alternativo (um comando só)

Se tiver Git Bash ou WSL no Windows / macOS / Linux:

```bash
npm run setup:local
```

Esse script executa automaticamente os passos 1 a 4 acima.

---

### Comandos úteis

```bash
# Desenvolvimento
npm run dev                # Inicia o servidor em http://localhost:3000
npm run build              # Build de produção
npm run type-check         # Verifica tipos TypeScript

# Banco de dados local
npm run db:up              # Sobe o DynamoDB Local (Docker)
npm run db:down            # Para todos os containers
npm run seed               # Popula dados (sem resetar a tabela)
npm run seed:reset         # Apaga e recria a tabela + seed completo

# Interface visual do banco
npm run db:admin           # Abre o DynamoDB Admin UI em http://localhost:8001

# Testes
npm run test               # Testes unitários (Vitest)
npm run test:watch         # Testes em modo watch
npm run test:e2e           # Testes E2E (Playwright)
npm run lint               # ESLint
npm run load:test          # Load test básico (k6)
```

---

### Como o modo mock funciona

| Flag | O que faz |
|---|---|
| `MOCK_AUTH=true` | Gera um JWT HS256 assinado localmente em vez de chamar o Cognito |
| `MOCK_SERVICES=true` | Bedrock retorna respostas de fixture; Textract retorna texto pré-definido; S3 aponta para `/api/dev/mock-upload` |
| `DYNAMODB_ENDPOINT` | Redireciona todas as queries do DynamoDB para `localhost:8000` |

Todas as features funcionam normalmente em modo mock — o código de negócio é idêntico ao de produção.

---

### Solução de problemas comuns

**`docker: command not found`**
→ Instale o [Docker Desktop](https://docs.docker.com/get-docker/) e certifique-se de que está em execução.

**`Error: connect ECONNREFUSED 127.0.0.1:8000`**
→ O DynamoDB Local não está rodando. Execute `npm run db:up` e aguarde alguns segundos.

**`Missing environment variable`**
→ Verifique se o arquivo `.env.local` existe. Se não, execute `cp .env.local.dev .env.local`.

**Seed falha com `ResourceNotFoundException`**
→ A tabela ainda não existe (primeira execução). Execute `npm run seed` novamente — o script cria a tabela automaticamente.

---

## Setup com AWS (produção)

<details>
<summary>Expandir instruções de produção</summary>

### Pré-requisitos

- Node.js 20+
- Conta AWS com Bedrock habilitado em `us-east-1`
- AWS CLI configurado (`aws configure`)

### 1. Deploy da infraestrutura (CDK)

```bash
cd infrastructure/cdk
npm install
npx cdk bootstrap
npx cdk deploy --all -c environment=dev
```

Anote os outputs: `UserPoolId`, `UserPoolClientId`, `TableName`, `ResumesBucketName`.

### 2. Configurar variáveis de ambiente

```bash
cp .env.local.dev .env.local
# Edite .env.local com os valores reais do CDK
# Remova as linhas MOCK_AUTH e MOCK_SERVICES
```

### 3. Executar

```bash
npm install
npm run dev
```

### Deploy para staging / prod

```bash
# Staging (push para main aciona automaticamente via CI/CD)
npx cdk deploy --all -c environment=staging

# Produção (via release no GitHub)
npx cdk deploy --all -c environment=prod -c alertEmail=seu@email.com
```

Secrets necessários no GitHub: `AWS_ROLE_ARN`, `ALERT_EMAIL`

</details>

---

## Estrutura do projeto

```
src/
├── app/              # Pages e API routes (App Router)
├── components/       # UI components reutilizáveis
├── features/         # Lógica de negócio por domínio
├── services/         # Integrações com AWS (Bedrock, S3, Textract, Cognito)
├── repositories/     # Acesso ao DynamoDB
├── lib/              # Configuração (env, aws-config, mock)
├── hooks/            # React hooks
├── types/            # TypeScript types e entidades
├── validators/       # Schemas Zod
└── utils/            # Utilitários (api-handler, rate-limit, etc.)

e2e/                  # Testes end-to-end com Playwright
infrastructure/cdk/   # AWS CDK stacks (Cognito, DynamoDB, S3, CloudWatch)
scripts/
├── seed/             # Scripts de seed do DynamoDB Local
└── load/             # Load tests com k6
docs/                 # Documentação técnica
```

---

## Documentação

- [PRD](docs/PRD.md) — Requisitos do produto
- [ADR](docs/ADR.md) — Decisões arquiteturais
- [API Spec](docs/API_SPEC.md) — Especificação REST
- [Data Model](docs/DATA_MODEL.md) — Modelagem DynamoDB
- [Roadmap](docs/ROADMAP.md) — Fases de desenvolvimento
- [Runbook](docs/RUNBOOK.md) — Deploy, rollback e incidentes

---

## Status do MVP

| Fase | Entrega | Status |
|---|---|---|
| 1 | Auth Cognito + dashboard base | ✅ |
| 2 | Upload e parsing de currículo | ✅ |
| 3 | Vagas + análise de compatibilidade | ✅ |
| 4 | Simulador de entrevista | ✅ |
| 5 | Avaliação por IA | ✅ |
| 6 | Plano de estudos + dashboard avançado | ✅ |
| 7 | CI/CD, E2E, rate limiting, runbook | ✅ |

---

## Segurança

- Rate limiting global (100 req/min) e por rotas IA (10 req/min)
- Security headers: HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy
- Validação Zod em todas as entradas de API
- S3: bucket privado com presigned URLs
- DynamoDB: PITR habilitado em produção

---

## Health check

```bash
curl http://localhost:3000/api/health
```
