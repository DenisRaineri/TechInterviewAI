# DATA MODEL — InterviewPilot

**Modelagem de Dados DynamoDB — Single Table Design**

| Campo | Valor |
|---|---|
| Projeto | InterviewPilot |
| Versão | 1.0.0 |
| Banco | Amazon DynamoDB |
| Padrão | Single Table Design |
| Data | 11/06/2026 |

---

## 1. Visão Geral

Todas as entidades do InterviewPilot residem em uma única tabela DynamoDB chamada **`InterviewPilot`**. O design utiliza chaves compostas (PK/SK) e Global Secondary Indexes (GSIs) para suportar todos os access patterns da aplicação com queries eficientes.

### Princípios

1. **Uma tabela, múltiplas entidades** — denormalização controlada
2. **Access pattern first** — modelagem guiada por queries, não por entidades
3. **PK sempre escoped** — dados isolados por usuário ou sessão
4. **Atributos tipados** — prefixo `entityType` para discriminação
5. **Timestamps ISO 8601** — `createdAt`, `updatedAt` em todas as entidades

---

## 2. Tabela Principal

### Configuração

| Propriedade | Valor |
|---|---|
| Nome | `InterviewPilot` |
| Billing Mode | PAY_PER_REQUEST (On-Demand) |
| Encryption | AWS owned key (SSE) |
| Point-in-Time Recovery | Enabled |
| Stream | NEW_AND_OLD_IMAGES (futuro: event-driven) |
| TTL Attribute | `ttl` (sessões expiradas, cache) |

### Schema de Chaves

| Atributo | Tipo | Descrição |
|---|---|---|
| `PK` | String | Partition Key — escopo da entidade |
| `SK` | String | Sort Key — identificador + ordenação |
| `GSI1PK` | String | GSI1 Partition Key |
| `GSI1SK` | String | GSI1 Sort Key |
| `GSI2PK` | String | GSI2 Partition Key |
| `GSI2SK` | String | GSI2 Sort Key |

### Global Secondary Indexes

| GSI | PK | SK | Propósito |
|---|---|---|---|
| **GSI1** | `GSI1PK` | `GSI1SK` | Lookup invertido (por resumeId, jobId) |
| **GSI2** | `GSI2PK` | `GSI2SK` | Queries temporais (sessões por data) |

---

## 3. Entidades

### 3.1 User (Perfil)

| Atributo | Valor |
|---|---|
| PK | `USER#{userId}` |
| SK | `PROFILE` |
| entityType | `USER` |

```json
{
  "PK": "USER#550e8400-e29b-41d4-a716-446655440000",
  "SK": "PROFILE",
  "entityType": "USER",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "email": "lucas@email.com",
  "name": "Lucas Silva",
  "cognitoSub": "abc123-cognito-sub",
  "preferences": {
    "defaultSeniority": "PLENO",
    "language": "pt-BR"
  },
  "stats": {
    "totalInterviews": 12,
    "averageScore": 7.8,
    "lastInterviewAt": "2026-06-10T15:30:00.000Z"
  },
  "createdAt": "2026-05-01T10:00:00.000Z",
  "updatedAt": "2026-06-10T15:30:00.000Z"
}
```

---

### 3.2 Resume (Currículo)

| Atributo | Valor |
|---|---|
| PK | `USER#{userId}` |
| SK | `RESUME#{resumeId}` |
| GSI1PK | `RESUME#{resumeId}` |
| GSI1SK | `USER#{userId}` |
| entityType | `RESUME` |

```json
{
  "PK": "USER#550e8400-e29b-41d4-a716-446655440000",
  "SK": "RESUME#660e8400-e29b-41d4-a716-446655440001",
  "GSI1PK": "RESUME#660e8400-e29b-41d4-a716-446655440001",
  "GSI1SK": "USER#550e8400-e29b-41d4-a716-446655440000",
  "entityType": "RESUME",
  "resumeId": "660e8400-e29b-41d4-a716-446655440001",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "fileName": "curriculo-lucas.pdf",
  "s3Key": "resumes/550e8400-e29b-41d4-a716-446655440000/660e8400-e29b-41d4-a716-446655440001.pdf",
  "s3Bucket": "interviewpilot-prod-resumes",
  "fileSizeBytes": 245760,
  "mimeType": "application/pdf",
  "status": "PARSED",
  "rawText": "Lucas Silva\nDesenvolvedor Full Stack...",
  "parsedData": {
    "name": "Lucas Silva",
    "email": "lucas@email.com",
    "phone": "+55 11 99999-9999",
    "summary": "Desenvolvedor Full Stack com 5 anos de experiência...",
    "experiences": [
      {
        "company": "TechCorp",
        "role": "Desenvolvedor Full Stack Pleno",
        "startDate": "2022-01",
        "endDate": null,
        "description": "Desenvolvimento de APIs REST e frontend React",
        "technologies": ["Node.js", "React", "AWS", "PostgreSQL"]
      }
    ],
    "education": [
      {
        "institution": "USP",
        "degree": "Bacharelado em Ciência da Computação",
        "startDate": "2016",
        "endDate": "2020"
      }
    ],
    "skills": ["Node.js", "React", "Next.js", "AWS", "Docker", "PostgreSQL", "TypeScript"],
    "certifications": [
      {
        "name": "AWS Solutions Architect Associate",
        "issuer": "Amazon Web Services",
        "date": "2024-03"
      }
    ]
  },
  "isActive": true,
  "createdAt": "2026-05-02T14:00:00.000Z",
  "updatedAt": "2026-05-02T14:05:00.000Z"
}
```

**Status possíveis:** `UPLOADING` → `PROCESSING` → `PARSED` | `ERROR`

---

### 3.3 JobDescription (Vaga)

| Atributo | Valor |
|---|---|
| PK | `USER#{userId}` |
| SK | `JOB#{jobId}` |
| GSI1PK | `JOB#{jobId}` |
| GSI1SK | `USER#{userId}` |
| entityType | `JOB` |

```json
{
  "PK": "USER#550e8400-e29b-41d4-a716-446655440000",
  "SK": "JOB#770e8400-e29b-41d4-a716-446655440002",
  "GSI1PK": "JOB#770e8400-e29b-41d4-a716-446655440002",
  "GSI1SK": "USER#550e8400-e29b-41d4-a716-446655440000",
  "entityType": "JOB",
  "jobId": "770e8400-e29b-41d4-a716-446655440002",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Senior Full Stack Engineer",
  "company": "StartupXYZ",
  "description": "Buscamos engenheiro sênior para liderar desenvolvimento de plataforma SaaS...",
  "requiredTechnologies": ["Node.js", "React", "AWS", "Docker", "Kubernetes", "GraphQL"],
  "seniority": "SENIOR",
  "location": "Remoto",
  "isActive": true,
  "createdAt": "2026-05-03T09:00:00.000Z",
  "updatedAt": "2026-05-03T09:00:00.000Z"
}
```

**Seniority enum:** `JUNIOR` | `PLENO` | `SENIOR`

---

### 3.4 Analysis (Análise de Compatibilidade)

| Atributo | Valor |
|---|---|
| PK | `USER#{userId}` |
| SK | `ANALYSIS#{analysisId}` |
| GSI1PK | `JOB#{jobId}` |
| GSI1SK | `ANALYSIS#{analysisId}` |
| entityType | `ANALYSIS` |

```json
{
  "PK": "USER#550e8400-e29b-41d4-a716-446655440000",
  "SK": "ANALYSIS#880e8400-e29b-41d4-a716-446655440003",
  "GSI1PK": "JOB#770e8400-e29b-41d4-a716-446655440002",
  "GSI1SK": "ANALYSIS#880e8400-e29b-41d4-a716-446655440003",
  "entityType": "ANALYSIS",
  "analysisId": "880e8400-e29b-41d4-a716-446655440003",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "resumeId": "660e8400-e29b-41d4-a716-446655440001",
  "jobId": "770e8400-e29b-41d4-a716-446655440002",
  "matchScore": 87,
  "pontosFortes": [
    "Experiência sólida com Node.js e React",
    "Certificação AWS Solutions Architect",
    "5 anos de experiência em desenvolvimento full stack"
  ],
  "pontosFracos": [
    "Sem experiência com Kubernetes em produção",
    "GraphQL não mencionado no currículo"
  ],
  "habilidadesAusentes": ["Kubernetes", "GraphQL", "Terraform"],
  "recomendacoes": [
    "Estudar fundamentos de Kubernetes e orquestração de containers",
    "Praticar GraphQL com Apollo Server",
    "Preparar exemplos de system design em escala"
  ],
  "technologiesPresent": ["Node.js", "React", "AWS", "Docker", "PostgreSQL", "TypeScript"],
  "technologiesMissing": ["Kubernetes", "GraphQL", "Terraform"],
  "createdAt": "2026-05-03T10:00:00.000Z"
}
```

---

### 3.5 InterviewSession (Sessão de Entrevista)

| Atributo | Valor |
|---|---|
| PK | `USER#{userId}` |
| SK | `SESSION#{sessionId}` |
| GSI2PK | `USER#{userId}` |
| GSI2SK | `SESSION#{createdAt}#{sessionId}` |
| entityType | `SESSION` |

```json
{
  "PK": "USER#550e8400-e29b-41d4-a716-446655440000",
  "SK": "SESSION#990e8400-e29b-41d4-a716-446655440004",
  "GSI2PK": "USER#550e8400-e29b-41d4-a716-446655440000",
  "GSI2SK": "SESSION#2026-06-10T15:00:00.000Z#990e8400-e29b-41d4-a716-446655440004",
  "entityType": "SESSION",
  "sessionId": "990e8400-e29b-41d4-a716-446655440004",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "jobId": "770e8400-e29b-41d4-a716-446655440002",
  "resumeId": "660e8400-e29b-41d4-a716-446655440001",
  "analysisId": "880e8400-e29b-41d4-a716-446655440003",
  "status": "COMPLETED",
  "config": {
    "seniority": "SENIOR",
    "questionCount": 10,
    "types": ["TECHNICAL", "SYSTEM_DESIGN", "BEHAVIORAL"],
    "durationMinutes": 45
  },
  "progress": {
    "totalQuestions": 10,
    "answeredQuestions": 10,
    "currentQuestionIndex": 9
  },
  "overallScore": 7.8,
  "startedAt": "2026-06-10T15:00:00.000Z",
  "completedAt": "2026-06-10T15:45:00.000Z",
  "createdAt": "2026-06-10T15:00:00.000Z",
  "updatedAt": "2026-06-10T15:45:00.000Z"
}
```

**Status possíveis:** `CREATED` → `IN_PROGRESS` → `EVALUATING` → `COMPLETED` | `ABANDONED`

---

### 3.6 Question (Pergunta)

| Atributo | Valor |
|---|---|
| PK | `SESSION#{sessionId}` |
| SK | `QUESTION#{order}#{questionId}` |
| entityType | `QUESTION` |

```json
{
  "PK": "SESSION#990e8400-e29b-41d4-a716-446655440004",
  "SK": "QUESTION#001#aa0e8400-e29b-41d4-a716-446655440005",
  "entityType": "QUESTION",
  "questionId": "aa0e8400-e29b-41d4-a716-446655440005",
  "sessionId": "990e8400-e29b-41d4-a716-446655440004",
  "order": 1,
  "type": "TECHNICAL",
  "category": "Node.js",
  "difficulty": "SENIOR",
  "text": "Explique como funciona o Event Loop do Node.js e como ele lida com operações I/O assíncronas. Compare com o modelo de threads tradicional.",
  "suggestedTimeMinutes": 5,
  "tags": ["nodejs", "async", "event-loop"],
  "createdAt": "2026-06-10T15:00:00.000Z"
}
```

**Type enum:** `TECHNICAL` | `SYSTEM_DESIGN` | `BEHAVIORAL`
**Difficulty enum:** `JUNIOR` | `PLENO` | `SENIOR`

---

### 3.7 Answer (Resposta)

| Atributo | Valor |
|---|---|
| PK | `SESSION#{sessionId}` |
| SK | `ANSWER#{order}#{answerId}` |
| entityType | `ANSWER` |

```json
{
  "PK": "SESSION#990e8400-e29b-41d4-a716-446655440004",
  "SK": "ANSWER#001#bb0e8400-e29b-41d4-a716-446655440006",
  "entityType": "ANSWER",
  "answerId": "bb0e8400-e29b-41d4-a716-446655440006",
  "questionId": "aa0e8400-e29b-41d4-a716-446655440005",
  "sessionId": "990e8400-e29b-41d4-a716-446655440004",
  "order": 1,
  "text": "O Event Loop do Node.js é baseado no modelo single-threaded...",
  "wordCount": 342,
  "timeSpentSeconds": 280,
  "createdAt": "2026-06-10T15:05:00.000Z",
  "updatedAt": "2026-06-10T15:05:00.000Z"
}
```

---

### 3.8 Feedback (Avaliação da Sessão)

| Atributo | Valor |
|---|---|
| PK | `SESSION#{sessionId}` |
| SK | `FEEDBACK` |
| entityType | `FEEDBACK` |

```json
{
  "PK": "SESSION#990e8400-e29b-41d4-a716-446655440004",
  "SK": "FEEDBACK",
  "entityType": "FEEDBACK",
  "sessionId": "990e8400-e29b-41d4-a716-446655440004",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "overallScore": 7.8,
  "criteriaScores": {
    "technicalAccuracy": 8.2,
    "communicationClarity": 7.5,
    "answerDepth": 7.0,
    "reasoningOrganization": 8.0,
    "demonstratedConfidence": 7.5
  },
  "summary": "Boa performance geral com domínio técnico sólido. Oportunidades de melhoria em profundidade de respostas de system design.",
  "strengths": [
    "Excelente conhecimento de Node.js e arquitetura assíncrona",
    "Respostas comportamentais bem estruturadas no formato STAR"
  ],
  "improvements": [
    "Aprofundar respostas de system design com números e trade-offs",
    "Mencionar casos reais de escalabilidade enfrentados"
  ],
  "questionFeedbacks": [
    {
      "questionId": "aa0e8400-e29b-41d4-a716-446655440005",
      "order": 1,
      "score": 8.5,
      "criteriaScores": {
        "technicalAccuracy": 9.0,
        "communicationClarity": 8.0,
        "answerDepth": 8.0,
        "reasoningOrganization": 8.5,
        "demonstratedConfidence": 8.0
      },
      "positivePoints": ["Explicação clara do Event Loop", "Comparação adequada com threads"],
      "improvementPoints": ["Poderia mencionar libuv e thread pool"],
      "modelAnswer": "O Event Loop é implementado via libuv e opera em fases..."
    }
  ],
  "createdAt": "2026-06-10T15:46:00.000Z"
}
```

---

### 3.9 StudyPlan (Plano de Estudos)

| Atributo | Valor |
|---|---|
| PK | `USER#{userId}` |
| SK | `STUDYPLAN#{planId}` |
| entityType | `STUDYPLAN` |

```json
{
  "PK": "USER#550e8400-e29b-41d4-a716-446655440000",
  "SK": "STUDYPLAN#cc0e8400-e29b-41d4-a716-446655440007",
  "entityType": "STUDYPLAN",
  "planId": "cc0e8400-e29b-41d4-a716-446655440007",
  "userId": "550e8400-e29b-41d4-a716-446655440000",
  "analysisId": "880e8400-e29b-41d4-a716-446655440003",
  "jobId": "770e8400-e29b-41d4-a716-446655440002",
  "durationWeeks": 4,
  "status": "ACTIVE",
  "weeks": [
    {
      "week": 1,
      "focus": "Fundamentos AWS Serverless",
      "topics": [
        {
          "id": "topic-1",
          "name": "AWS Lambda",
          "description": "Funções serverless, triggers, cold starts, best practices",
          "priority": "HIGH",
          "estimatedHours": 8,
          "resources": [
            { "type": "DOCUMENTATION", "title": "AWS Lambda Developer Guide", "url": "https://docs.aws.amazon.com/lambda/" }
          ],
          "completed": false
        },
        {
          "id": "topic-2",
          "name": "API Gateway",
          "description": "REST APIs, authorizers, throttling, caching",
          "priority": "HIGH",
          "estimatedHours": 6,
          "resources": [],
          "completed": false
        }
      ]
    },
    {
      "week": 2,
      "focus": "Bancos de Dados e Event-Driven",
      "topics": [
        {
          "id": "topic-3",
          "name": "DynamoDB",
          "description": "Single table design, GSIs, streams",
          "priority": "HIGH",
          "estimatedHours": 10,
          "resources": [],
          "completed": false
        },
        {
          "id": "topic-4",
          "name": "Event-Driven Architecture",
          "description": "SQS, SNS, EventBridge, padrões de mensageria",
          "priority": "MEDIUM",
          "estimatedHours": 8,
          "resources": [],
          "completed": false
        }
      ]
    },
    {
      "week": 3,
      "focus": "System Design",
      "topics": [
        {
          "id": "topic-5",
          "name": "System Design Fundamentals",
          "description": "CAP theorem, load balancing, sharding",
          "priority": "HIGH",
          "estimatedHours": 12,
          "resources": [],
          "completed": false
        },
        {
          "id": "topic-6",
          "name": "Escalabilidade",
          "description": "Horizontal vs vertical scaling, auto-scaling",
          "priority": "HIGH",
          "estimatedHours": 8,
          "resources": [],
          "completed": false
        }
      ]
    },
    {
      "week": 4,
      "focus": "Observabilidade e DevOps",
      "topics": [
        {
          "id": "topic-7",
          "name": "Observabilidade",
          "description": "Logs, métricas, tracing, alertas",
          "priority": "MEDIUM",
          "estimatedHours": 6,
          "resources": [],
          "completed": false
        },
        {
          "id": "topic-8",
          "name": "Kubernetes",
          "description": "Pods, services, deployments, Helm",
          "priority": "HIGH",
          "estimatedHours": 10,
          "resources": [],
          "completed": false
        }
      ]
    }
  ],
  "progress": {
    "totalTopics": 8,
    "completedTopics": 0,
    "percentComplete": 0
  },
  "createdAt": "2026-06-10T16:00:00.000Z",
  "updatedAt": "2026-06-10T16:00:00.000Z"
}
```

---

## 4. Mapa de Access Patterns

| # | Access Pattern | Operação DynamoDB | Keys |
|---|---|---|---|
| AP-01 | Buscar perfil do usuário | `GetItem` | PK=`USER#id`, SK=`PROFILE` |
| AP-02 | Criar/atualizar perfil | `PutItem` / `UpdateItem` | PK=`USER#id`, SK=`PROFILE` |
| AP-03 | Listar currículos do usuário | `Query` | PK=`USER#id`, SK begins_with `RESUME#` |
| AP-04 | Buscar currículo por ID | `GetItem` | PK=`USER#id`, SK=`RESUME#id` |
| AP-05 | Buscar currículo ativo | `Query` + Filter `isActive=true` | PK=`USER#id`, SK begins_with `RESUME#` |
| AP-06 | Listar vagas do usuário | `Query` | PK=`USER#id`, SK begins_with `JOB#` |
| AP-07 | Buscar vaga por ID | `GetItem` | PK=`USER#id`, SK=`JOB#id` |
| AP-08 | Buscar análises de uma vaga | `Query GSI1` | GSI1PK=`JOB#id`, GSI1SK begins_with `ANALYSIS#` |
| AP-09 | Última análise do usuário | `Query` + Sort desc | PK=`USER#id`, SK begins_with `ANALYSIS#` |
| AP-10 | Listar sessões do usuário (recentes) | `Query GSI2` | GSI2PK=`USER#id`, ScanIndexForward=false |
| AP-11 | Buscar sessão por ID | `GetItem` | PK=`USER#id`, SK=`SESSION#id` |
| AP-12 | Listar perguntas da sessão | `Query` | PK=`SESSION#id`, SK begins_with `QUESTION#` |
| AP-13 | Listar respostas da sessão | `Query` | PK=`SESSION#id`, SK begins_with `ANSWER#` |
| AP-14 | Buscar feedback da sessão | `GetItem` | PK=`SESSION#id`, SK=`FEEDBACK` |
| AP-15 | Buscar plano de estudos ativo | `Query` + Filter `status=ACTIVE` | PK=`USER#id`, SK begins_with `STUDYPLAN#` |
| AP-16 | Dashboard stats | `GetItem` + `Query GSI2` (limit 10) | Múltiplas queries |
| AP-17 | Sessão completa (perguntas + respostas + feedback) | `Query` × 3 | PK=`SESSION#id` |

---

## 5. Diagrama ER (Conceitual)

```mermaid
erDiagram
    User ||--o{ Resume : uploads
    User ||--o{ JobDescription : creates
    User ||--o{ InterviewSession : conducts
    User ||--o{ StudyPlan : receives
    Resume ||--o{ Analysis : analyzed_in
    JobDescription ||--o{ Analysis : analyzed_for
    JobDescription ||--o{ InterviewSession : targets
    InterviewSession ||--|{ Question : contains
    InterviewSession ||--|{ Answer : contains
    InterviewSession ||--o| Feedback : evaluated_by
    Analysis ||--o| StudyPlan : generates
    Question ||--o| Answer : answered_by
```

---

## 6. Diagrama de Chaves

```mermaid
flowchart TD
    subgraph tableMain [Tabela InterviewPilot]
        UserItem["PK: USER#id | SK: PROFILE"]
        ResumeItem["PK: USER#id | SK: RESUME#id"]
        JobItem["PK: USER#id | SK: JOB#id"]
        AnalysisItem["PK: USER#id | SK: ANALYSIS#id"]
        SessionItem["PK: USER#id | SK: SESSION#id"]
        StudyPlanItem["PK: USER#id | SK: STUDYPLAN#id"]
        QuestionItem["PK: SESSION#id | SK: QUESTION#order#id"]
        AnswerItem["PK: SESSION#id | SK: ANSWER#order#id"]
        FeedbackItem["PK: SESSION#id | SK: FEEDBACK"]
    end

    subgraph gsi1 [GSI1 - Lookup Invertido]
        GSI1Resume["GSI1PK: RESUME#id"]
        GSI1Job["GSI1PK: JOB#id"]
        GSI1Analysis["GSI1PK: JOB#id | GSI1SK: ANALYSIS#id"]
    end

    subgraph gsi2 [GSI2 - Temporal]
        GSI2Session["GSI2PK: USER#id | GSI2SK: SESSION#date#id"]
    end

    ResumeItem --> GSI1Resume
    JobItem --> GSI1Job
    AnalysisItem --> GSI1Analysis
    SessionItem --> GSI2Session
```

---

## 7. Transações e Consistência

### Transações Atômicas (TransactWriteItems)

| Operação | Items |
|---|---|
| Criar sessão + perguntas | Session + N Questions |
| Finalizar sessão + criar feedback | Session (update status) + Feedback |
| Re-upload currículo | Old Resume (isActive=false) + New Resume |

### Conditional Writes

| Cenário | Condição |
|---|---|
| Criar sessão | `attribute_not_exists(PK)` |
| Atualizar resposta | `status = IN_PROGRESS` na Session |
| Marcar tópico concluído | `attribute_exists(PK)` no StudyPlan |

### Eventual Consistency

- GSI queries são eventually consistent (aceitável para dashboard/histórico)
- GetItem na tabela principal é strongly consistent

---

## 8. Estimativa de Storage

| Entidade | Tamanho Médio | Items/Usuário/Mês | Storage/Usuário/Mês |
|---|---|---|---|
| User | 1 KB | 1 | 1 KB |
| Resume | 10 KB | 1 | 10 KB |
| Job | 2 KB | 3 | 6 KB |
| Analysis | 3 KB | 3 | 9 KB |
| Session | 1 KB | 5 | 5 KB |
| Question | 0.5 KB | 50 (5 sessões × 10) | 25 KB |
| Answer | 2 KB | 50 | 100 KB |
| Feedback | 5 KB | 5 | 25 KB |
| StudyPlan | 4 KB | 1 | 4 KB |
| **Total** | — | — | **~185 KB/usuário/mês** |

**Projeção 5.000 MAU:** ~925 MB/mês (~$0.23/mês storage DynamoDB)

---

## 9. TTL (Time To Live)

| Entidade | TTL | Propósito |
|---|---|---|
| Session (ABANDONED) | +30 dias | Cleanup de sessões abandonadas |
| Analysis (cached) | +90 dias | Cache de análises antigas |
| Presigned URL metadata | +1 hora | Cleanup de URLs expiradas |

---

## 10. TypeScript Types

```typescript
// src/types/entities.ts

export type EntityType =
  | 'USER'
  | 'RESUME'
  | 'JOB'
  | 'ANALYSIS'
  | 'SESSION'
  | 'QUESTION'
  | 'ANSWER'
  | 'FEEDBACK'
  | 'STUDYPLAN';

export type Seniority = 'JUNIOR' | 'PLENO' | 'SENIOR';
export type QuestionType = 'TECHNICAL' | 'SYSTEM_DESIGN' | 'BEHAVIORAL';
export type SessionStatus = 'CREATED' | 'IN_PROGRESS' | 'EVALUATING' | 'COMPLETED' | 'ABANDONED';
export type ResumeStatus = 'UPLOADING' | 'PROCESSING' | 'PARSED' | 'ERROR';
export type StudyPlanStatus = 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
export type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface DynamoDBItem {
  PK: string;
  SK: string;
  entityType: EntityType;
  GSI1PK?: string;
  GSI1SK?: string;
  GSI2PK?: string;
  GSI2SK?: string;
  createdAt: string;
  updatedAt?: string;
  ttl?: number;
}

export interface User extends DynamoDBItem {
  entityType: 'USER';
  userId: string;
  email: string;
  name: string;
  cognitoSub: string;
  preferences: {
    defaultSeniority: Seniority;
    language: string;
  };
  stats: {
    totalInterviews: number;
    averageScore: number;
    lastInterviewAt?: string;
  };
}

export interface Resume extends DynamoDBItem {
  entityType: 'RESUME';
  resumeId: string;
  userId: string;
  fileName: string;
  s3Key: string;
  s3Bucket: string;
  fileSizeBytes: number;
  mimeType: string;
  status: ResumeStatus;
  rawText?: string;
  parsedData?: ParsedResumeData;
  isActive: boolean;
}

export interface ParsedResumeData {
  name: string;
  email: string;
  phone?: string;
  summary?: string;
  experiences: Experience[];
  education: Education[];
  skills: string[];
  certifications: Certification[];
}

export interface Experience {
  company: string;
  role: string;
  startDate: string;
  endDate?: string | null;
  description: string;
  technologies: string[];
}

export interface Education {
  institution: string;
  degree: string;
  startDate: string;
  endDate: string;
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
}

export interface JobDescription extends DynamoDBItem {
  entityType: 'JOB';
  jobId: string;
  userId: string;
  title: string;
  company: string;
  description: string;
  requiredTechnologies: string[];
  seniority: Seniority;
  location?: string;
  isActive: boolean;
}

export interface Analysis extends DynamoDBItem {
  entityType: 'ANALYSIS';
  analysisId: string;
  userId: string;
  resumeId: string;
  jobId: string;
  matchScore: number;
  pontosFortes: string[];
  pontosFracos: string[];
  habilidadesAusentes: string[];
  recomendacoes: string[];
  technologiesPresent: string[];
  technologiesMissing: string[];
}

export interface InterviewSession extends DynamoDBItem {
  entityType: 'SESSION';
  sessionId: string;
  userId: string;
  jobId: string;
  resumeId: string;
  analysisId?: string;
  status: SessionStatus;
  config: SessionConfig;
  progress: SessionProgress;
  overallScore?: number;
  startedAt?: string;
  completedAt?: string;
}

export interface SessionConfig {
  seniority: Seniority;
  questionCount: number;
  types: QuestionType[];
  durationMinutes?: number;
}

export interface SessionProgress {
  totalQuestions: number;
  answeredQuestions: number;
  currentQuestionIndex: number;
}

export interface Question extends DynamoDBItem {
  entityType: 'QUESTION';
  questionId: string;
  sessionId: string;
  order: number;
  type: QuestionType;
  category: string;
  difficulty: Seniority;
  text: string;
  suggestedTimeMinutes: number;
  tags: string[];
}

export interface Answer extends DynamoDBItem {
  entityType: 'ANSWER';
  answerId: string;
  questionId: string;
  sessionId: string;
  order: number;
  text: string;
  wordCount: number;
  timeSpentSeconds?: number;
}

export interface Feedback extends DynamoDBItem {
  entityType: 'FEEDBACK';
  sessionId: string;
  userId: string;
  overallScore: number;
  criteriaScores: CriteriaScores;
  summary: string;
  strengths: string[];
  improvements: string[];
  questionFeedbacks: QuestionFeedback[];
}

export interface CriteriaScores {
  technicalAccuracy: number;
  communicationClarity: number;
  answerDepth: number;
  reasoningOrganization: number;
  demonstratedConfidence: number;
}

export interface QuestionFeedback {
  questionId: string;
  order: number;
  score: number;
  criteriaScores: CriteriaScores;
  positivePoints: string[];
  improvementPoints: string[];
  modelAnswer?: string;
}

export interface StudyPlan extends DynamoDBItem {
  entityType: 'STUDYPLAN';
  planId: string;
  userId: string;
  analysisId: string;
  jobId: string;
  durationWeeks: number;
  status: StudyPlanStatus;
  weeks: StudyWeek[];
  progress: {
    totalTopics: number;
    completedTopics: number;
    percentComplete: number;
  };
}

export interface StudyWeek {
  week: number;
  focus: string;
  topics: StudyTopic[];
}

export interface StudyTopic {
  id: string;
  name: string;
  description: string;
  priority: Priority;
  estimatedHours: number;
  resources: StudyResource[];
  completed: boolean;
}

export interface StudyResource {
  type: 'DOCUMENTATION' | 'VIDEO' | 'ARTICLE' | 'COURSE' | 'BOOK';
  title: string;
  url: string;
}
```

---

## 11. Key Builders

```typescript
// src/lib/dynamodb-keys.ts

export const Keys = {
  user: {
    pk: (userId: string) => `USER#${userId}`,
    sk: () => 'PROFILE' as const,
  },
  resume: {
    pk: (userId: string) => `USER#${userId}`,
    sk: (resumeId: string) => `RESUME#${resumeId}`,
    gsi1pk: (resumeId: string) => `RESUME#${resumeId}`,
    gsi1sk: (userId: string) => `USER#${userId}`,
  },
  job: {
    pk: (userId: string) => `USER#${userId}`,
    sk: (jobId: string) => `JOB#${jobId}`,
    gsi1pk: (jobId: string) => `JOB#${jobId}`,
    gsi1sk: (userId: string) => `USER#${userId}`,
  },
  analysis: {
    pk: (userId: string) => `USER#${userId}`,
    sk: (analysisId: string) => `ANALYSIS#${analysisId}`,
    gsi1pk: (jobId: string) => `JOB#${jobId}`,
    gsi1sk: (analysisId: string) => `ANALYSIS#${analysisId}`,
  },
  session: {
    pk: (userId: string) => `USER#${userId}`,
    sk: (sessionId: string) => `SESSION#${sessionId}`,
    gsi2pk: (userId: string) => `USER#${userId}`,
    gsi2sk: (createdAt: string, sessionId: string) =>
      `SESSION#${createdAt}#${sessionId}`,
  },
  question: {
    pk: (sessionId: string) => `SESSION#${sessionId}`,
    sk: (order: number, questionId: string) =>
      `QUESTION#${String(order).padStart(3, '0')}#${questionId}`,
  },
  answer: {
    pk: (sessionId: string) => `SESSION#${sessionId}`,
    sk: (order: number, answerId: string) =>
      `ANSWER#${String(order).padStart(3, '0')}#${answerId}`,
  },
  feedback: {
    pk: (sessionId: string) => `SESSION#${sessionId}`,
    sk: () => 'FEEDBACK' as const,
  },
  studyPlan: {
    pk: (userId: string) => `USER#${userId}`,
    sk: (planId: string) => `STUDYPLAN#${planId}`,
  },
} as const;
```

---

## Histórico de Revisões

| Versão | Data | Autor | Alterações |
|---|---|---|---|
| 1.0.0 | 11/06/2026 | Equipe | Versão inicial da modelagem |
