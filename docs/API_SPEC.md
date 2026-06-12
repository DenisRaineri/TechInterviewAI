# API SPEC — InterviewPilot

**Especificação REST das APIs**

| Campo | Valor |
|---|---|
| Projeto | InterviewPilot |
| Versão | 1.0.0 |
| Base URL | `https://api.interviewpilot.com` (prod) / `http://localhost:3000` (dev) |
| Formato | JSON |
| Autenticação | Bearer JWT (Cognito Access Token) |
| Data | 11/06/2026 |

---

## 1. Convenções Gerais

### 1.1 Headers Obrigatórios

```http
Content-Type: application/json
Authorization: Bearer {accessToken}
X-Request-Id: {uuid}          # Opcional — gerado se ausente
```

### 1.2 Formato de Resposta de Sucesso

```json
{
  "success": true,
  "data": { },
  "meta": {
    "requestId": "uuid",
    "timestamp": "2026-06-11T22:00:00.000Z"
  }
}
```

### 1.3 Formato de Resposta de Erro

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Descrição legível do erro",
    "details": [
      { "field": "email", "message": "Email inválido" }
    ]
  },
  "meta": {
    "requestId": "uuid",
    "timestamp": "2026-06-11T22:00:00.000Z"
  }
}
```

### 1.4 Códigos de Erro

| HTTP Status | Code | Descrição |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Payload inválido |
| 401 | `UNAUTHORIZED` | Token ausente ou inválido |
| 403 | `FORBIDDEN` | Sem permissão para recurso |
| 404 | `NOT_FOUND` | Recurso não encontrado |
| 409 | `CONFLICT` | Recurso já existe ou estado inválido |
| 422 | `UNPROCESSABLE_ENTITY` | Regra de negócio violada |
| 429 | `RATE_LIMIT_EXCEEDED` | Limite de requisições excedido |
| 500 | `INTERNAL_ERROR` | Erro interno do servidor |
| 503 | `SERVICE_UNAVAILABLE` | Bedrock ou serviço AWS indisponível |

### 1.5 Paginação

```json
{
  "data": [],
  "pagination": {
    "nextToken": "eyJ...",
    "hasMore": true,
    "limit": 20
  }
}
```

Query params: `?limit=20&nextToken=eyJ...`

### 1.6 Rate Limiting

| Tier | Limite |
|---|---|
| Autenticado | 100 req/min |
| Operações IA | 10 req/min |
| Upload | 5 req/min |

Header de resposta: `X-RateLimit-Remaining: 95`

---

## 2. Autenticação

Base path: `/api/auth`

### 2.1 POST /api/auth/register

Cadastra novo usuário no Cognito.

**Auth:** Não requerida

**Request Body:**

```json
{
  "email": "lucas@email.com",
  "password": "SenhaForte@123",
  "name": "Lucas Silva"
}
```

**Validação (Zod):**

| Campo | Regras |
|---|---|
| email | Email válido, max 255 chars |
| password | Min 8, maiúscula, minúscula, número, especial |
| name | Min 2, max 100 chars |

**Response 201:**

```json
{
  "success": true,
  "data": {
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "lucas@email.com",
    "confirmationRequired": true,
    "message": "Verifique seu email para confirmar o cadastro"
  }
}
```

**Errors:** 400 (validação), 409 (email já existe)

---

### 2.2 POST /api/auth/confirm

Confirma cadastro com código do email.

**Auth:** Não requerida

**Request Body:**

```json
{
  "email": "lucas@email.com",
  "confirmationCode": "123456"
}
```

**Response 200:**

```json
{
  "success": true,
  "data": {
    "message": "Conta confirmada com sucesso"
  }
}
```

---

### 2.3 POST /api/auth/login

Autentica usuário e retorna tokens.

**Auth:** Não requerida

**Request Body:**

```json
{
  "email": "lucas@email.com",
  "password": "SenhaForte@123"
}
```

**Response 200:**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbG...",
    "idToken": "eyJhbG...",
    "refreshToken": "eyJjdH...",
    "expiresIn": 3600,
    "tokenType": "Bearer",
    "user": {
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "email": "lucas@email.com",
      "name": "Lucas Silva"
    }
  }
}
```

**Errors:** 401 (credenciais inválidas), 403 (email não confirmado)

---

### 2.4 POST /api/auth/refresh

Renova access token usando refresh token.

**Auth:** Não requerida (usa refresh token no body)

**Request Body:**

```json
{
  "refreshToken": "eyJjdH..."
}
```

**Response 200:**

```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbG...",
    "idToken": "eyJhbG...",
    "expiresIn": 3600
  }
}
```

---

### 2.5 POST /api/auth/forgot-password

Inicia fluxo de recuperação de senha.

**Auth:** Não requerida

**Request Body:**

```json
{
  "email": "lucas@email.com"
}
```

**Response 200:**

```json
{
  "success": true,
  "data": {
    "message": "Código de recuperação enviado para o email"
  }
}
```

---

### 2.6 POST /api/auth/reset-password

Confirma nova senha com código.

**Auth:** Não requerida

**Request Body:**

```json
{
  "email": "lucas@email.com",
  "confirmationCode": "123456",
  "newPassword": "NovaSenha@456"
}
```

**Response 200:**

```json
{
  "success": true,
  "data": {
    "message": "Senha alterada com sucesso"
  }
}
```

---

### 2.7 POST /api/auth/logout

Invalida sessão do usuário.

**Auth:** Bearer Token

**Response 200:**

```json
{
  "success": true,
  "data": {
    "message": "Logout realizado com sucesso"
  }
}
```

---

### 2.8 GET /api/auth/me

Retorna perfil do usuário autenticado.

**Auth:** Bearer Token

**Response 200:**

```json
{
  "success": true,
  "data": {
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "lucas@email.com",
    "name": "Lucas Silva",
    "preferences": {
      "defaultSeniority": "PLENO",
      "language": "pt-BR"
    },
    "stats": {
      "totalInterviews": 12,
      "averageScore": 7.8,
      "lastInterviewAt": "2026-06-10T15:30:00.000Z"
    },
    "createdAt": "2026-05-01T10:00:00.000Z"
  }
}
```

---

## 3. Currículo (Resume)

Base path: `/api/resume`

### 3.1 POST /api/resume/upload-url

Gera presigned URL para upload direto ao S3.

**Auth:** Bearer Token

**Request Body:**

```json
{
  "fileName": "curriculo-lucas.pdf",
  "fileSizeBytes": 245760,
  "mimeType": "application/pdf"
}
```

**Validação:**

| Campo | Regras |
|---|---|
| fileName | Max 255 chars, extensão .pdf |
| fileSizeBytes | Max 5.242.880 (5MB) |
| mimeType | Deve ser `application/pdf` |

**Response 200:**

```json
{
  "success": true,
  "data": {
    "uploadUrl": "https://interviewpilot-prod-resumes.s3.amazonaws.com/...",
    "s3Key": "resumes/550e8400.../660e8400....pdf",
    "resumeId": "660e8400-e29b-41d4-a716-446655440001",
    "expiresAt": "2026-06-11T22:15:00.000Z"
  }
}
```

---

### 3.2 POST /api/resume

Notifica backend após upload e inicia processamento.

**Auth:** Bearer Token

**Request Body:**

```json
{
  "resumeId": "660e8400-e29b-41d4-a716-446655440001",
  "s3Key": "resumes/550e8400.../660e8400....pdf",
  "fileName": "curriculo-lucas.pdf"
}
```

**Response 202 (Accepted — processamento async):**

```json
{
  "success": true,
  "data": {
    "resumeId": "660e8400-e29b-41d4-a716-446655440001",
    "status": "PROCESSING",
    "message": "Currículo em processamento. Consulte GET /api/resume/:id para status."
  }
}
```

---

### 3.3 GET /api/resume

Lista currículos do usuário.

**Auth:** Bearer Token

**Query Params:** `?limit=10&nextToken=...`

**Response 200:**

```json
{
  "success": true,
  "data": [
    {
      "resumeId": "660e8400-e29b-41d4-a716-446655440001",
      "fileName": "curriculo-lucas.pdf",
      "status": "PARSED",
      "isActive": true,
      "parsedData": {
        "name": "Lucas Silva",
        "email": "lucas@email.com",
        "skills": ["Node.js", "React", "AWS"]
      },
      "createdAt": "2026-05-02T14:00:00.000Z"
    }
  ],
  "pagination": {
    "hasMore": false,
    "limit": 10
  }
}
```

---

### 3.4 GET /api/resume/:id

Busca currículo por ID com dados completos.

**Auth:** Bearer Token

**Response 200:**

```json
{
  "success": true,
  "data": {
    "resumeId": "660e8400-e29b-41d4-a716-446655440001",
    "fileName": "curriculo-lucas.pdf",
    "status": "PARSED",
    "isActive": true,
    "parsedData": {
      "name": "Lucas Silva",
      "email": "lucas@email.com",
      "phone": "+55 11 99999-9999",
      "summary": "Desenvolvedor Full Stack com 5 anos...",
      "experiences": [],
      "education": [],
      "skills": ["Node.js", "React", "AWS"],
      "certifications": []
    },
    "createdAt": "2026-05-02T14:00:00.000Z",
    "updatedAt": "2026-05-02T14:05:00.000Z"
  }
}
```

**Errors:** 404 (não encontrado), 403 (não pertence ao usuário)

---

### 3.5 PATCH /api/resume/:id

Atualiza dados parseados (edição manual).

**Auth:** Bearer Token

**Request Body:**

```json
{
  "parsedData": {
    "name": "Lucas Silva",
    "skills": ["Node.js", "React", "AWS", "TypeScript"]
  }
}
```

**Response 200:** Currículo atualizado completo.

---

### 3.6 DELETE /api/resume/:id

Remove currículo (soft delete — `isActive=false`).

**Auth:** Bearer Token

**Response 200:**

```json
{
  "success": true,
  "data": {
    "message": "Currículo removido com sucesso"
  }
}
```

---

## 4. Vagas (Jobs)

Base path: `/api/jobs`

### 4.1 POST /api/jobs

Cadastra nova vaga.

**Auth:** Bearer Token

**Request Body:**

```json
{
  "title": "Senior Full Stack Engineer",
  "company": "StartupXYZ",
  "description": "Buscamos engenheiro sênior para liderar desenvolvimento de plataforma SaaS. Responsabilidades incluem arquitetura de sistemas, code review e mentoria de juniors...",
  "requiredTechnologies": ["Node.js", "React", "AWS", "Docker", "Kubernetes"],
  "seniority": "SENIOR",
  "location": "Remoto"
}
```

**Validação:**

| Campo | Regras |
|---|---|
| title | Min 3, max 200 chars |
| company | Min 2, max 200 chars |
| description | Min 100, max 10000 chars |
| requiredTechnologies | Array min 1, max 30 items |
| seniority | Enum: JUNIOR, PLENO, SENIOR |
| location | Opcional, max 200 chars |

**Response 201:**

```json
{
  "success": true,
  "data": {
    "jobId": "770e8400-e29b-41d4-a716-446655440002",
    "title": "Senior Full Stack Engineer",
    "company": "StartupXYZ",
    "seniority": "SENIOR",
    "createdAt": "2026-06-11T22:00:00.000Z"
  }
}
```

---

### 4.2 GET /api/jobs

Lista vagas do usuário.

**Auth:** Bearer Token

**Query Params:** `?limit=20&nextToken=...&active=true`

**Response 200:**

```json
{
  "success": true,
  "data": [
    {
      "jobId": "770e8400-e29b-41d4-a716-446655440002",
      "title": "Senior Full Stack Engineer",
      "company": "StartupXYZ",
      "seniority": "SENIOR",
      "requiredTechnologies": ["Node.js", "React", "AWS"],
      "isActive": true,
      "createdAt": "2026-05-03T09:00:00.000Z"
    }
  ],
  "pagination": { "hasMore": false, "limit": 20 }
}
```

---

### 4.3 GET /api/jobs/:id

Busca vaga por ID.

**Auth:** Bearer Token

**Response 200:** Vaga completa.

---

### 4.4 PATCH /api/jobs/:id

Atualiza vaga existente.

**Auth:** Bearer Token

**Request Body:** Campos parciais (mesmos do POST).

**Response 200:** Vaga atualizada.

---

### 4.5 DELETE /api/jobs/:id

Remove vaga (soft delete).

**Auth:** Bearer Token

**Response 200:** Confirmação.

---

## 5. Análise de Compatibilidade

Base path: `/api/jobs/:jobId/analysis`

### 5.1 POST /api/jobs/:jobId/analysis

Gera análise de compatibilidade currículo × vaga.

**Auth:** Bearer Token

**Request Body:**

```json
{
  "resumeId": "660e8400-e29b-41d4-a716-446655440001"
}
```

**Response 200:**

```json
{
  "success": true,
  "data": {
    "analysisId": "880e8400-e29b-41d4-a716-446655440003",
    "resumeId": "660e8400-e29b-41d4-a716-446655440001",
    "jobId": "770e8400-e29b-41d4-a716-446655440002",
    "matchScore": 87,
    "pontosFortes": [
      "Experiência sólida com Node.js e React",
      "Certificação AWS Solutions Architect"
    ],
    "pontosFracos": [
      "Sem experiência com Kubernetes em produção"
    ],
    "habilidadesAusentes": ["Kubernetes", "GraphQL"],
    "recomendacoes": [
      "Estudar fundamentos de Kubernetes",
      "Praticar GraphQL com projetos práticos"
    ],
    "technologiesPresent": ["Node.js", "React", "AWS", "Docker"],
    "technologiesMissing": ["Kubernetes", "GraphQL"],
    "createdAt": "2026-06-11T22:00:00.000Z"
  }
}
```

**Errors:**
- 404 (job ou resume não encontrado)
- 422 (resume não parseado)
- 503 (Bedrock indisponível)

**Latência esperada:** 5–15s

---

### 5.2 GET /api/jobs/:jobId/analysis

Lista análises de uma vaga.

**Auth:** Bearer Token

**Response 200:** Array de análises ordenadas por data desc.

---

### 5.3 GET /api/jobs/:jobId/analysis/:analysisId

Busca análise específica.

**Auth:** Bearer Token

**Response 200:** Análise completa.

---

## 6. Geração de Perguntas

Base path: `/api/questions`

### 6.1 POST /api/questions/generate

Gera perguntas personalizadas para entrevista.

**Auth:** Bearer Token

**Request Body:**

```json
{
  "jobId": "770e8400-e29b-41d4-a716-446655440002",
  "resumeId": "660e8400-e29b-41d4-a716-446655440001",
  "config": {
    "seniority": "SENIOR",
    "questionCount": 10,
    "types": ["TECHNICAL", "SYSTEM_DESIGN", "BEHAVIORAL"],
    "distribution": {
      "TECHNICAL": 5,
      "SYSTEM_DESIGN": 3,
      "BEHAVIORAL": 2
    }
  }
}
```

**Validação:**

| Campo | Regras |
|---|---|
| questionCount | Min 5, max 20 |
| types | Array min 1, valores do enum |
| distribution | Soma deve igualar questionCount |

**Response 200:**

```json
{
  "success": true,
  "data": {
    "questions": [
      {
        "questionId": "aa0e8400-e29b-41d4-a716-446655440005",
        "order": 1,
        "type": "TECHNICAL",
        "category": "Node.js",
        "difficulty": "SENIOR",
        "text": "Explique como funciona o Event Loop do Node.js...",
        "suggestedTimeMinutes": 5,
        "tags": ["nodejs", "async"]
      }
    ],
    "totalQuestions": 10
  }
}
```

---

## 7. Simulação de Entrevista

Base path: `/api/interview`

### 7.1 POST /api/interview

Cria sessão de entrevista e gera perguntas.

**Auth:** Bearer Token

**Request Body:**

```json
{
  "jobId": "770e8400-e29b-41d4-a716-446655440002",
  "resumeId": "660e8400-e29b-41d4-a716-446655440001",
  "analysisId": "880e8400-e29b-41d4-a716-446655440003",
  "config": {
    "seniority": "SENIOR",
    "questionCount": 10,
    "types": ["TECHNICAL", "SYSTEM_DESIGN", "BEHAVIORAL"]
  }
}
```

**Response 201:**

```json
{
  "success": true,
  "data": {
    "sessionId": "990e8400-e29b-41d4-a716-446655440004",
    "status": "CREATED",
    "config": {
      "seniority": "SENIOR",
      "questionCount": 10,
      "types": ["TECHNICAL", "SYSTEM_DESIGN", "BEHAVIORAL"]
    },
    "progress": {
      "totalQuestions": 10,
      "answeredQuestions": 0,
      "currentQuestionIndex": 0
    },
    "firstQuestion": {
      "questionId": "aa0e8400-e29b-41d4-a716-446655440005",
      "order": 1,
      "type": "TECHNICAL",
      "text": "Explique como funciona o Event Loop...",
      "suggestedTimeMinutes": 5
    },
    "createdAt": "2026-06-11T22:00:00.000Z"
  }
}
```

---

### 7.2 GET /api/interview

Lista sessões do usuário.

**Auth:** Bearer Token

**Query Params:** `?limit=10&status=COMPLETED&nextToken=...`

**Response 200:** Array de sessões resumidas.

---

### 7.3 GET /api/interview/:sessionId

Busca sessão com pergunta atual.

**Auth:** Bearer Token

**Response 200:**

```json
{
  "success": true,
  "data": {
    "sessionId": "990e8400-e29b-41d4-a716-446655440004",
    "status": "IN_PROGRESS",
    "progress": {
      "totalQuestions": 10,
      "answeredQuestions": 3,
      "currentQuestionIndex": 3
    },
    "currentQuestion": {
      "questionId": "...",
      "order": 4,
      "type": "SYSTEM_DESIGN",
      "text": "Projete um sistema de URL shortener...",
      "suggestedTimeMinutes": 10
    },
    "job": {
      "title": "Senior Full Stack Engineer",
      "company": "StartupXYZ"
    }
  }
}
```

---

### 7.4 POST /api/interview/:sessionId/answers

Submete resposta para pergunta atual.

**Auth:** Bearer Token

**Request Body:**

```json
{
  "questionId": "aa0e8400-e29b-41d4-a716-446655440005",
  "text": "O Event Loop do Node.js é baseado no modelo single-threaded...",
  "timeSpentSeconds": 280
}
```

**Validação:**

| Campo | Regras |
|---|---|
| questionId | UUID válido, deve pertencer à sessão |
| text | Min 10, max 10000 chars |
| timeSpentSeconds | Opcional, min 0 |

**Response 200:**

```json
{
  "success": true,
  "data": {
    "answerId": "bb0e8400-e29b-41d4-a716-446655440006",
    "progress": {
      "totalQuestions": 10,
      "answeredQuestions": 4,
      "currentQuestionIndex": 4
    },
    "nextQuestion": {
      "questionId": "...",
      "order": 5,
      "type": "BEHAVIORAL",
      "text": "Conte sobre uma situação em que você teve que resolver um conflito...",
      "suggestedTimeMinutes": 5
    },
    "isLastQuestion": false
  }
}
```

---

### 7.5 POST /api/interview/:sessionId/complete

Finaliza sessão e dispara avaliação.

**Auth:** Bearer Token

**Response 202:**

```json
{
  "success": true,
  "data": {
    "sessionId": "990e8400-e29b-41d4-a716-446655440004",
    "status": "EVALUATING",
    "message": "Avaliação em andamento. Consulte GET /api/interview/:id/result."
  }
}
```

---

### 7.6 GET /api/interview/:sessionId/questions

Lista todas as perguntas da sessão.

**Auth:** Bearer Token

**Response 200:** Array de perguntas com respostas (se existirem).

---

## 8. Avaliação

Base path: `/api/interview/:sessionId`

### 8.1 POST /api/interview/:sessionId/evaluate

Dispara (ou re-dispara) avaliação por IA.

**Auth:** Bearer Token

**Response 202:** Status EVALUATING.

---

### 8.2 GET /api/interview/:sessionId/result

Retorna resultado completo da avaliação.

**Auth:** Bearer Token

**Response 200:**

```json
{
  "success": true,
  "data": {
    "sessionId": "990e8400-e29b-41d4-a716-446655440004",
    "status": "COMPLETED",
    "overallScore": 7.8,
    "criteriaScores": {
      "technicalAccuracy": 8.2,
      "communicationClarity": 7.5,
      "answerDepth": 7.0,
      "reasoningOrganization": 8.0,
      "demonstratedConfidence": 7.5
    },
    "summary": "Boa performance geral com domínio técnico sólido.",
    "strengths": [
      "Excelente conhecimento de Node.js",
      "Respostas STAR bem estruturadas"
    ],
    "improvements": [
      "Aprofundar respostas de system design",
      "Mencionar casos reais de escalabilidade"
    ],
    "questionFeedbacks": [
      {
        "questionId": "aa0e8400-e29b-41d4-a716-446655440005",
        "order": 1,
        "questionText": "Explique como funciona o Event Loop...",
        "answerText": "O Event Loop do Node.js...",
        "score": 8.5,
        "criteriaScores": {
          "technicalAccuracy": 9.0,
          "communicationClarity": 8.0,
          "answerDepth": 8.0,
          "reasoningOrganization": 8.5,
          "demonstratedConfidence": 8.0
        },
        "positivePoints": ["Explicação clara do Event Loop"],
        "improvementPoints": ["Poderia mencionar libuv"],
        "modelAnswer": "O Event Loop é implementado via libuv..."
      }
    ],
    "completedAt": "2026-06-10T15:46:00.000Z"
  }
}
```

**Response 202 (se ainda avaliando):**

```json
{
  "success": true,
  "data": {
    "sessionId": "...",
    "status": "EVALUATING",
    "message": "Avaliação em andamento. Tente novamente em alguns segundos."
  }
}
```

---

## 9. Plano de Estudos

Base path: `/api/study-plan`

### 9.1 POST /api/study-plan

Gera plano de estudos personalizado.

**Auth:** Bearer Token

**Request Body:**

```json
{
  "analysisId": "880e8400-e29b-41d4-a716-446655440003",
  "durationWeeks": 4
}
```

**Response 201:**

```json
{
  "success": true,
  "data": {
    "planId": "cc0e8400-e29b-41d4-a716-446655440007",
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
            "description": "Funções serverless, triggers, cold starts",
            "priority": "HIGH",
            "estimatedHours": 8,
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
    "createdAt": "2026-06-11T22:00:00.000Z"
  }
}
```

---

### 9.2 GET /api/study-plan

Lista planos do usuário.

**Auth:** Bearer Token

**Query Params:** `?status=ACTIVE`

**Response 200:** Array de planos.

---

### 9.3 GET /api/study-plan/:planId

Busca plano completo.

**Auth:** Bearer Token

**Response 200:** Plano com todas as semanas e tópicos.

---

### 9.4 PATCH /api/study-plan/:planId/topics/:topicId

Marca tópico como concluído/não concluído.

**Auth:** Bearer Token

**Request Body:**

```json
{
  "completed": true
}
```

**Response 200:** Plano atualizado com progress recalculado.

---

## 10. Dashboard

Base path: `/api/dashboard`

### 10.1 GET /api/dashboard/stats

Retorna métricas agregadas do dashboard.

**Auth:** Bearer Token

**Response 200:**

```json
{
  "success": true,
  "data": {
    "totalInterviews": 12,
    "averageScore": 7.8,
    "scoreTrend": [
      { "date": "2026-06-01", "score": 6.5 },
      { "date": "2026-06-05", "score": 7.2 },
      { "date": "2026-06-10", "score": 7.8 }
    ],
    "recentSessions": [
      {
        "sessionId": "990e8400-e29b-41d4-a716-446655440004",
        "jobTitle": "Senior Full Stack Engineer",
        "company": "StartupXYZ",
        "overallScore": 7.8,
        "completedAt": "2026-06-10T15:46:00.000Z"
      }
    ],
    "topStrengths": [
      { "skill": "Node.js", "averageScore": 8.5, "count": 8 },
      { "skill": "Comunicação", "averageScore": 8.0, "count": 12 }
    ],
    "topWeaknesses": [
      { "skill": "System Design", "averageScore": 6.2, "count": 5 },
      { "skill": "Kubernetes", "averageScore": 5.8, "count": 3 }
    ],
    "activeStudyPlan": {
      "planId": "cc0e8400-e29b-41d4-a716-446655440007",
      "percentComplete": 25
    }
  }
}
```

---

## 11. Health Check

### 11.1 GET /api/health

Verifica saúde da aplicação.

**Auth:** Não requerida

**Response 200:**

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "version": "1.0.0",
    "environment": "production",
    "services": {
      "dynamodb": "ok",
      "s3": "ok",
      "bedrock": "ok",
      "cognito": "ok"
    },
    "timestamp": "2026-06-11T22:00:00.000Z"
  }
}
```

---

## 12. Mapa de Endpoints

| Método | Endpoint | Auth | Descrição |
|---|---|---|---|
| POST | `/api/auth/register` | — | Cadastro |
| POST | `/api/auth/confirm` | — | Confirmar email |
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/refresh` | — | Refresh token |
| POST | `/api/auth/forgot-password` | — | Recuperar senha |
| POST | `/api/auth/reset-password` | — | Resetar senha |
| POST | `/api/auth/logout` | ✓ | Logout |
| GET | `/api/auth/me` | ✓ | Perfil |
| POST | `/api/resume/upload-url` | ✓ | Presigned URL |
| POST | `/api/resume` | ✓ | Processar currículo |
| GET | `/api/resume` | ✓ | Listar currículos |
| GET | `/api/resume/:id` | ✓ | Buscar currículo |
| PATCH | `/api/resume/:id` | ✓ | Editar currículo |
| DELETE | `/api/resume/:id` | ✓ | Remover currículo |
| POST | `/api/jobs` | ✓ | Criar vaga |
| GET | `/api/jobs` | ✓ | Listar vagas |
| GET | `/api/jobs/:id` | ✓ | Buscar vaga |
| PATCH | `/api/jobs/:id` | ✓ | Editar vaga |
| DELETE | `/api/jobs/:id` | ✓ | Remover vaga |
| POST | `/api/jobs/:id/analysis` | ✓ | Análise compatibilidade |
| GET | `/api/jobs/:id/analysis` | ✓ | Listar análises |
| GET | `/api/jobs/:id/analysis/:aid` | ✓ | Buscar análise |
| POST | `/api/questions/generate` | ✓ | Gerar perguntas |
| POST | `/api/interview` | ✓ | Criar sessão |
| GET | `/api/interview` | ✓ | Listar sessões |
| GET | `/api/interview/:id` | ✓ | Buscar sessão |
| POST | `/api/interview/:id/answers` | ✓ | Submeter resposta |
| POST | `/api/interview/:id/complete` | ✓ | Finalizar sessão |
| GET | `/api/interview/:id/questions` | ✓ | Listar perguntas |
| POST | `/api/interview/:id/evaluate` | ✓ | Avaliar sessão |
| GET | `/api/interview/:id/result` | ✓ | Resultado avaliação |
| POST | `/api/study-plan` | ✓ | Gerar plano |
| GET | `/api/study-plan` | ✓ | Listar planos |
| GET | `/api/study-plan/:id` | ✓ | Buscar plano |
| PATCH | `/api/study-plan/:id/topics/:tid` | ✓ | Marcar tópico |
| GET | `/api/dashboard/stats` | ✓ | Métricas dashboard |
| GET | `/api/health` | — | Health check |

---

## 13. Middleware Pipeline

```mermaid
flowchart LR
    Request["HTTP Request"]
    CORS["CORS Handler"]
    RateLimit["Rate Limiter"]
    Auth["JWT Verification"]
    Validation["Zod Validation"]
    Handler["Route Handler"]
    Logger["Structured Logger"]
    Response["HTTP Response"]

    Request --> CORS --> RateLimit --> Auth --> Validation --> Handler --> Logger --> Response
```

---

## Histórico de Revisões

| Versão | Data | Autor | Alterações |
|---|---|---|---|
| 1.0.0 | 11/06/2026 | Equipe | Versão inicial da especificação |
