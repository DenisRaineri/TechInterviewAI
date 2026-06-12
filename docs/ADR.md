# ADR — Architecture Decision Records

**InterviewPilot — Registros de Decisões Arquiteturais**

| Campo | Valor |
|---|---|
| Projeto | InterviewPilot |
| Versão | 1.0.0 |
| Data | 11/06/2026 |
| Status | Accepted |

---

## Índice

| ADR | Título | Status |
|---|---|---|
| [ADR-001](#adr-001-nextjs-15-como-framework-full-stack) | Next.js 15 como Framework Full Stack | Accepted |
| [ADR-002](#adr-002-aws-cognito-para-autenticação) | AWS Cognito para Autenticação | Accepted |
| [ADR-003](#adr-003-dynamodb-single-table-design) | DynamoDB Single Table Design | Accepted |
| [ADR-004](#adr-004-amazon-s3-para-armazenamento-de-arquivos) | Amazon S3 para Armazenamento de Arquivos | Accepted |
| [ADR-005](#adr-005-amazon-bedrock-com-claude-sonnet) | Amazon Bedrock com Claude Sonnet | Accepted |
| [ADR-006](#adr-006-amazon-textract-para-extração-de-pdf) | Amazon Textract para Extração de PDF | Accepted |
| [ADR-007](#adr-007-clean-architecture-com-feature-based-structure) | Clean Architecture com Feature-Based Structure | Accepted |
| [ADR-008](#adr-008-repository-pattern-para-acesso-a-dados) | Repository Pattern para Acesso a Dados | Accepted |
| [ADR-009](#adr-009-aws-cdk-para-infraestrutura) | AWS CDK para Infraestrutura | Accepted |
| [ADR-010](#adr-010-observabilidade-com-cloudwatch) | Observabilidade com CloudWatch | Accepted |
| [ADR-011](#adr-011-presigned-urls-para-upload-de-arquivos) | Presigned URLs para Upload de Arquivos | Accepted |
| [ADR-012](#adr-012-validação-com-zod-em-frontend-e-backend) | Validação com Zod em Frontend e Backend | Accepted |

---

## ADR-001: Next.js 15 como Framework Full Stack

### Status
**Accepted**

### Contexto
InterviewPilot precisa de uma aplicação web moderna com SSR/SSG, API backend, autenticação e UI responsiva. A equipe tem expertise em React/TypeScript. É necessário unificar frontend e backend para reduzir complexidade operacional no MVP.

### Decisão
Utilizar **Next.js 15 com App Router** como framework full stack, combinando:
- Frontend React com Server Components
- Route Handlers para APIs REST
- Middleware para proteção de rotas
- TypeScript end-to-end

### Alternativas Consideradas

| Alternativa | Prós | Contras |
|---|---|---|
| React SPA + Express/NestJS separados | Separação clara FE/BE | Dois deploys, CORS, mais infra |
| Remix | SSR nativo, boa DX | Ecossistema menor, menos AWS examples |
| Angular + Lambda | Enterprise-ready | Curva de aprendizado, stack diferente |
| **Next.js 15 (escolhido)** | Full stack unificado, Vercel/AWS deploy, App Router maduro | Vendor coupling moderado |

### Consequências

**Positivas:**
- Codebase unificada com tipos compartilhados
- Deploy simplificado (Amplify, ECS ou Lambda@Edge)
- Server Components reduzem bundle JS
- Middleware nativo para auth guards

**Negativivas:**
- Acoplamento frontend/backend no mesmo repo
- Cold starts em Route Handlers se deployado em Lambda
- Limitações de long-running requests (timeout 30s em Lambda)

### Mitigações
- Feature-based architecture para desacoplar módulos
- Operações longas (IA) com polling ou streaming
- Deploy em ECS/Fargate se cold start for problema

---

## ADR-002: AWS Cognito para Autenticação

### Status
**Accepted**

### Contexto
A aplicação requer cadastro, login, recuperação de senha, verificação de email e controle de sessão. A solução deve escalar para milhares de usuários sem gerenciar infraestrutura de auth manualmente.

### Decisão
Utilizar **AWS Cognito User Pool** para autenticação, com:
- Email como username
- Política de senha forte
- Verificação de email automática
- JWT tokens (access, id, refresh)
- Hosted UI opcional (fase futura)

### Alternativas Consideradas

| Alternativa | Prós | Contras |
|---|---|---|
| Auth0 | Feature-rich, boa DX | Custo elevado em escala |
| Firebase Auth | Simples, gratuito inicial | Fora do ecossistema AWS |
| NextAuth.js + DB custom | Flexível | Manutenção de sessões, segurança manual |
| **AWS Cognito (escolhido)** | Integração nativa AWS, escalável, custo baixo | UX de customização limitada |

### Consequências

**Positivas:**
- Integração direta com IAM roles via Identity Pool (futuro)
- Sem servidor de auth para manter
- Compliance built-in (SOC, HIPAA eligible)
- MFA disponível sem código adicional

**Negativivas:**
- Customização de UI de login limitada (mitigado com UI própria + SDK)
- Debugging de erros Cognito pode ser opaco
- Rate limits em operações de admin

### Implementação
```
Frontend → amazon-cognito-identity-js / AWS Amplify Auth
Backend  → Verificação JWT via jwks-rsa + middleware
Tokens   → HttpOnly cookies (access) + refresh rotation
```

---

## ADR-003: DynamoDB Single Table Design

### Status
**Accepted**

### Contexto
InterviewPilot possui múltiplas entidades (User, Resume, Job, Session, Question, Answer, Feedback, StudyPlan) com padrões de acesso variados. Precisamos de banco NoSQL escalável, serverless e com latência previsível.

### Decisão
Utilizar **DynamoDB com Single Table Design** na tabela `InterviewPilot`, com:
- PK/SK compostas por entidade
- 2 GSIs para queries invertidas e temporais
- On-demand billing (pay-per-request)
- Point-in-time recovery habilitado

### Alternativas Consideradas

| Alternativa | Prós | Contras |
|---|---|---|
| PostgreSQL (RDS) | Relacional, SQL familiar, joins | Scaling vertical, custo fixo, manutenção |
| Multi-table DynamoDB | Modelagem intuitiva | Mais tabelas, mais RCU/WCU, cross-table queries |
| MongoDB Atlas | Flexível, agregações | Fora AWS, custo, latência cross-cloud |
| **Single Table DynamoDB (escolhido)** | Uma query por access pattern, escalável, serverless | Curva de aprendizado, modelagem upfront |

### Consequências

**Positivas:**
- Access patterns otimizados (1 Query = dashboard data)
- Auto-scaling sem intervenção
- Custo proporcional ao uso
- Latência single-digit ms

**Negativivas:**
- Modelagem upfront rigorosa; mudanças de schema exigem migração
- Sem joins nativos; denormalização necessária
- Hot partitions se userId mal distribuído (mitigado por UUID)

### Access Patterns Suportados

| Pattern | Operação | Keys |
|---|---|---|
| Perfil do usuário | GetItem | PK=`USER#id`, SK=`PROFILE` |
| Currículos do usuário | Query | PK=`USER#id`, SK begins_with `RESUME#` |
| Vagas do usuário | Query | PK=`USER#id`, SK begins_with `JOB#` |
| Sessões do usuário | Query GSI2 | GSI2PK=`USER#id`, GSI2SK begins_with `SESSION#` |
| Perguntas de sessão | Query | PK=`SESSION#id`, SK begins_with `QUESTION#` |
| Respostas de sessão | Query | PK=`SESSION#id`, SK begins_with `ANSWER#` |
| Feedback de sessão | GetItem | PK=`SESSION#id`, SK=`FEEDBACK` |
| Análise por vaga | Query GSI1 | GSI1PK=`JOB#id`, GSI1SK begins_with `ANALYSIS#` |

---

## ADR-004: Amazon S3 para Armazenamento de Arquivos

### Status
**Accepted**

### Contexto
Usuários fazem upload de currículos em PDF (até 5MB). Arquivos devem ser armazenados de forma segura, durável e acessível apenas pelo proprietário.

### Decisão
Utilizar **Amazon S3** com:
- Bucket privado (sem acesso público)
- SSE-S3 encryption at-rest
- Prefixo por usuário: `resumes/{userId}/{resumeId}.pdf`
- Lifecycle policy: mover para Glacier após 365 dias (futuro)
- Versioning habilitado

### Alternativas Consideradas

| Alternativa | Prós | Contras |
|---|---|---|
| Armazenar PDF no DynamoDB | Sem serviço extra | Limite 400KB por item, custo alto |
| EFS | File system | Overkill, custo fixo |
| Base64 no banco | Simples | Ineficiente, limite de tamanho |
| **S3 (escolhido)** | Durabilidade 11 nines, escalável, barato | Latência adicional para download |

### Consequências

**Positivas:**
- Armazenamento ilimitado e durável
- Integração nativa com Textract (S3 → Textract)
- Presigned URLs para upload direto (sem passar pelo servidor)
- Custo ~$0.023/GB/mês

**Negativivas:**
- Latência adicional para download (mitigado com presigned URLs)
- Necessidade de gerenciar lifecycle e cleanup

---

## ADR-005: Amazon Bedrock com Claude Sonnet

### Status
**Accepted**

### Contexto
InterviewPilot depende de IA para parsing de currículo, análise de compatibilidade, geração de perguntas, avaliação de respostas e planos de estudo. A solução deve ser enterprise-grade, com controle de dados e sem enviar PII para APIs externas não-AWS.

### Decisão
Utilizar **Amazon Bedrock** com modelo **Claude Sonnet** (`anthropic.claude-sonnet-4-20250514-v1:0` ou equivalente disponível na região) para todas as operações de inferência.

### Alternativas Consideradas

| Alternativa | Prós | Contras |
|---|---|---|
| OpenAI API (GPT-4) | Qualidade comprovada | Dados saem da AWS, custo, compliance |
| Self-hosted LLM (Llama) | Controle total | Infra GPU cara, qualidade inferior |
| SageMaker endpoints | Custom models | Complexidade operacional |
| **Bedrock + Claude (escolhido)** | Dados na AWS, Claude quality, pay-per-token | Disponibilidade regional, custo por token |

### Consequências

**Positivas:**
- Dados permanecem na AWS (compliance LGPD facilitado)
- Claude Sonnet excelente em raciocínio e JSON estruturado
- Sem infra de GPU para gerenciar
- Prompt caching (futuro) reduz custo

**Negativivas:**
- Custo por token em escala (~$3/M input, ~$15/M output)
- Latência 5–15s por request complexo
- Dependência de disponibilidade regional Bedrock
- Rate limits por conta/região

### Mitigações
- Prompts otimizados para reduzir tokens
- Cache de análises idênticas (hash currículo + vaga)
- Retry com exponential backoff
- Loading states e UX assíncrona
- Monitoramento de custo via CloudWatch + Budgets

### Operações de IA

| Operação | Tokens Estimados (I/O) | Latência |
|---|---|---|
| Parse currículo | 2K / 1K | ~5s |
| Análise compatibilidade | 3K / 1K | ~8s |
| Gerar 10 perguntas | 2K / 2K | ~10s |
| Avaliar 10 respostas | 5K / 3K | ~20s |
| Plano de estudos | 2K / 2K | ~10s |

---

## ADR-006: Amazon Textract para Extração de PDF

### Status
**Accepted**

### Contexto
Currículos em PDF precisam ter texto extraído antes do parsing por IA. PDFs podem conter layouts complexos, tabelas e múltiplas colunas.

### Decisão
Utilizar **Amazon Textract** (`DetectDocumentText` ou `AnalyzeDocument`) para extração de texto de PDFs armazenados no S3.

### Alternativas Consideradas

| Alternativa | Prós | Contras |
|---|---|---|
| pdf-parse (npm) | Gratuito, local | Falha em PDFs complexos, sem OCR |
| Claude Vision (multimodal) | Parsing + extração | Custo alto, tokens de imagem |
| Tesseract OCR | Open source | Qualidade inferior, self-hosted |
| **Textract (escolhido)** | OCR nativo AWS, tabelas, integração S3 | Custo por página (~$0.0015) |

### Consequências

**Positivas:**
- Alta precisão em documentos estruturados
- Integração direta S3 → Textract (async)
- Suporte a OCR para PDFs escaneados

**Negativivas:**
- Custo adicional por página processada
- Latência async (5–15s para documentos grandes)
- Resultado é texto bruto; parsing estruturado ainda depende de Claude

### Pipeline
```
PDF (S3) → Textract (texto bruto) → Claude (JSON estruturado) → DynamoDB
```

---

## ADR-007: Clean Architecture com Feature-Based Structure

### Status
**Accepted**

### Contexto
A aplicação possui múltiplas funcionalidades independentes (auth, resume, job, interview, evaluation, study-plan). Precisamos de arquitetura que permita escalar equipes, testar isoladamente e trocar implementações.

### Decisão
Adotar **Clean Architecture** com organização **Feature-Based**:

```
src/
├── app/           → Presentation (pages, routes, layouts)
├── features/      → Use Cases (lógica de negócio por feature)
├── services/      → Infrastructure (AWS SDK wrappers)
├── repositories/  → Data Access (DynamoDB queries)
├── lib/           → Configuração de clientes AWS
├── components/    → UI reutilizável
├── validators/    → Schemas Zod
├── types/         → TypeScript interfaces
├── hooks/         → React hooks customizados
└── utils/         → Funções utilitárias
```

### Princípios Aplicados

| Princípio | Aplicação |
|---|---|
| **SRP** | Cada feature module tem responsabilidade única |
| **OCP** | Services implementam interfaces; novos providers sem alterar use cases |
| **LSP** | Repositories substituíveis (DynamoDB → mock em testes) |
| **ISP** | Interfaces granulares por domínio |
| **DIP** | Features dependem de abstrações (interfaces), não de implementações |

### Camadas

```mermaid
flowchart TD
    Presentation["Presentation (app/, components/)"]
    UseCases["Use Cases (features/)"]
    Repositories["Repositories (repositories/)"]
    Services["Services (services/, lib/)"]
    External["External (AWS APIs)"]

    Presentation --> UseCases
    UseCases --> Repositories
    UseCases --> Services
    Repositories --> Services
    Services --> External
```

### Consequências

**Positivas:**
- Features independentes e testáveis
- Troca de implementação (ex: Bedrock → OpenAI) sem afetar use cases
- Onboarding facilitado (estrutura previsível)
- Alinhado com DDD (bounded contexts por feature)

**Negativivas:**
- Mais arquivos/boilerplate que abordagem monolítica
- Curva inicial para devs não familiarizados

---

## ADR-008: Repository Pattern para Acesso a Dados

### Status
**Accepted**

### Contexto
Com DynamoDB Single Table Design, queries são específicas e complexas. Use cases não devem conhecer detalhes de PK/SK/GSI.

### Decisão
Implementar **Repository Pattern** com um repository por agregado:

| Repository | Responsabilidade |
|---|---|
| `UserRepository` | CRUD perfil de usuário |
| `ResumeRepository` | CRUD currículos + metadados |
| `JobRepository` | CRUD vagas |
| `InterviewRepository` | Sessões, perguntas, respostas, feedback |
| `StudyPlanRepository` | Planos de estudo |

### Interface Exemplo

```typescript
interface ResumeRepository {
  create(userId: string, data: CreateResumeInput): Promise<Resume>;
  findById(userId: string, resumeId: string): Promise<Resume | null>;
  findByUser(userId: string): Promise<Resume[]>;
  update(userId: string, resumeId: string, data: UpdateResumeInput): Promise<Resume>;
  delete(userId: string, resumeId: string): Promise<void>;
}
```

### Consequências

**Positivas:**
- Use cases desacoplados de DynamoDB
- Testes unitários com mocks de repository
- Queries centralizadas e otimizadas
- Migração de banco facilitada (teoricamente)

**Negativivas:**
- Camada adicional de abstração
- Mapping entity ↔ DynamoDB item manual

---

## ADR-009: AWS CDK para Infraestrutura

### Status
**Accepted**

### Contexto
A infraestrutura AWS (Cognito, S3, DynamoDB, IAM, CloudWatch) deve ser reproducível, versionada e deployável por ambiente (dev, staging, prod).

### Decisão
Utilizar **AWS CDK (TypeScript)** com stacks modulares:

| Stack | Recursos |
|---|---|
| `CognitoStack` | User Pool, App Client, Identity Pool |
| `StorageStack` | S3 Bucket, policies, lifecycle |
| `DatabaseStack` | DynamoDB Table, GSIs, PITR |
| `MonitoringStack` | CloudWatch Dashboards, Alarms, Log Groups |

### Alternativas Consideradas

| Alternativa | Prós | Contras |
|---|---|---|
| Terraform | Multi-cloud, maduro | HCL, state management |
| CloudFormation (YAML) | Nativo AWS | Verboso, difícil de manter |
| Serverless Framework | Simples para Lambda | Limitado para infra complexa |
| **AWS CDK (escolhido)** | TypeScript, constructs reutilizáveis, type-safe | Lock-in AWS |

### Consequências

**Positivas:**
- Infra as Code versionada no Git
- Type-safe com autocomplete
- Constructs de alto nível (L2/L3)
- Deploy por ambiente via context/config

**Negativivas:**
- Synth pode ser lento em stacks grandes
- Debugging de deploy failures pode ser complexo

---

## ADR-010: Observabilidade com CloudWatch

### Status
**Accepted**

### Contexto
Aplicação SaaS em produção requer visibilidade de erros, latência, uso e custos. Sem observabilidade, incidentes são detectados pelos usuários.

### Decisão
Implementar observabilidade com **Amazon CloudWatch**:

| Pilar | Implementação |
|---|---|
| **Logs** | Structured JSON logs via `@aws-lambda-powertools/logger` ou wrapper custom |
| **Métricas** | Custom metrics (EMF) + AWS service metrics |
| **Tracing** | X-Ray (fase futura) |
| **Alarmes** | Error rate > 1%, P99 latency > 10s, Bedrock throttling |
| **Dashboards** | Por ambiente: API health, IA operations, user activity |

### Formato de Log Estruturado

```json
{
  "timestamp": "2026-06-11T22:00:00.000Z",
  "level": "INFO",
  "requestId": "uuid",
  "userId": "user-uuid",
  "action": "interview.evaluate",
  "durationMs": 12500,
  "status": "success",
  "metadata": {
    "sessionId": "session-uuid",
    "questionCount": 10
  }
}
```

### Consequências

**Positivas:**
- Detecção proativa de problemas
- Debugging facilitado com requestId correlation
- Métricas de negócio (entrevistas/dia, scores médios)

**Negativivas:**
- Custo CloudWatch em volume (~$0.50/GB ingest)
- Retenção de logs requer política definida

---

## ADR-011: Presigned URLs para Upload de Arquivos

### Status
**Accepted**

### Contexto
Upload de PDFs (até 5MB) não deve passar pelo servidor Next.js para evitar timeout, consumo de memória e gargalo de bandwidth.

### Decisão
Utilizar **S3 Presigned URLs** para upload direto do browser:

```
1. Frontend solicita presigned URL → POST /api/resume/upload-url
2. Backend gera URL com PutObject (expiração 15 min)
3. Frontend faz PUT direto para S3
4. Frontend notifica backend → POST /api/resume (com s3Key)
5. Backend dispara Textract + parsing
```

### Consequências

**Positivas:**
- Upload não consome recursos do servidor
- Escalável para arquivos maiores
- Segurança: URL expira, prefixo restrito por userId

**Negativivas:**
- Fluxo em 2 etapas (mais complexo no frontend)
- CORS configuration necessária no bucket

---

## ADR-012: Validação com Zod em Frontend e Backend

### Status
**Accepted**

### Contexto
Todos os inputs de usuário e payloads de API devem ser validados para segurança e consistência. Schemas duplicados entre frontend e backend causam drift.

### Decisão
Utilizar **Zod** como biblioteca de validação única, com schemas compartilhados:

```
src/validators/
├── auth.schema.ts
├── resume.schema.ts
├── job.schema.ts
├── interview.schema.ts
└── study-plan.schema.ts
```

- Frontend: React Hook Form + `@hookform/resolvers/zod`
- Backend: Parse no Route Handler antes de chamar use case

### Consequências

**Positivas:**
- Single source of truth para validação
- TypeScript types inferidos automaticamente (`z.infer<typeof schema>`)
- Mensagens de erro consistentes FE/BE

**Negativivas:**
- Schemas complexos podem impactar bundle size (mitigado com tree-shaking)

---

## Diagrama de Decisões

```mermaid
flowchart TD
    subgraph presentation [Presentation Layer]
        NextJS["Next.js 15 App Router"]
        ShadcnUI["shadcn/ui + TailwindCSS"]
        RHF["React Hook Form + Zod"]
    end

    subgraph application [Application Layer]
        Features["Feature Modules"]
        Repos["Repository Pattern"]
    end

    subgraph infrastructure [Infrastructure Layer]
        Cognito["AWS Cognito"]
        S3["Amazon S3"]
        DDB["DynamoDB Single Table"]
        Bedrock["Bedrock Claude Sonnet"]
        Textract["Amazon Textract"]
        CW["CloudWatch"]
    end

    subgraph iac [Infrastructure as Code]
        CDK["AWS CDK TypeScript"]
    end

    NextJS --> Features
    ShadcnUI --> NextJS
    RHF --> NextJS
    Features --> Repos
    Repos --> DDB
    Features --> S3
    Features --> Bedrock
    Features --> Textract
    NextJS --> Cognito
    CDK --> Cognito
    CDK --> S3
    CDK --> DDB
    CDK --> CW
    Features --> CW
```

---

## Histórico de Revisões

| Versão | Data | Autor | Alterações |
|---|---|---|---|
| 1.0.0 | 11/06/2026 | Equipe | Versão inicial — 12 ADRs |
