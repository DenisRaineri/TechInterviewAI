# ROADMAP — InterviewPilot

**Roadmap de Desenvolvimento por Etapas**

| Campo | Valor |
|---|---|
| Projeto | InterviewPilot |
| Versão | 1.0.0 |
| Duração Total | 14 semanas |
| Data Início | Jun/2026 |
| Data | 11/06/2026 |

---

## 1. Visão Geral

Este roadmap define as 7 fases de desenvolvimento do InterviewPilot MVP, da fundação técnica ao deploy em produção. Cada fase possui entregáveis claros, critérios de aceite e dependências.

```mermaid
gantt
    title Roadmap InterviewPilot MVP
    dateFormat YYYY-MM-DD
    axisFormat %d/%m

    section Fase1
    Setup e Auth           :f1, 2026-06-15, 14d

    section Fase2
    Upload Currículo       :f2, after f1, 14d

    section Fase3
    Vaga e Análise         :f3, after f2, 14d

    section Fase4
    Entrevista             :f4, after f3, 14d

    section Fase5
    Avaliação IA           :f5, after f4, 14d

    section Fase6
    Dashboard e Plano      :f6, after f5, 14d

    section Fase7
    Infra e Deploy         :f7, after f6, 14d
```

---

## 2. Fase 1 — Fundação e Autenticação

**Semanas 1–2 | Prioridade: P0**

### Objetivo
Estabelecer a base do projeto, infraestrutura mínima e fluxo completo de autenticação.

### Entregáveis

| # | Entregável | Detalhes |
|---|---|---|
| 1.1 | Projeto Next.js 15 | App Router, TypeScript, TailwindCSS, ESLint, Prettier |
| 1.2 | shadcn/ui setup | Componentes base: Button, Input, Card, Form, Toast |
| 1.3 | Estrutura de pastas | Feature-based architecture conforme ADR-007 |
| 1.4 | CDK stacks base | Cognito, DynamoDB, S3 (deploy dev) |
| 1.5 | Auth backend | Route handlers: register, login, refresh, forgot-password |
| 1.6 | Auth frontend | Telas: login, register, forgot-password |
| 1.7 | Middleware auth | Proteção de rotas `/dashboard/*` |
| 1.8 | User repository | CRUD perfil no DynamoDB |
| 1.9 | Validators | Schemas Zod para auth |
| 1.10 | Logger base | Structured logging utility |

### Tarefas Técnicas

```
□ npx create-next-app@latest (App Router, TS, Tailwind)
□ Configurar shadcn/ui + tema customizado
□ Criar estrutura src/ conforme arquitetura
□ Implementar CDK CognitoStack + DatabaseStack + StorageStack
□ Deploy infra dev: cdk deploy --all -c environment=dev
□ Configurar .env.local com outputs CDK
□ Implementar lib/cognito.ts (SDK wrapper)
□ Implementar lib/dynamodb.ts (Document Client)
□ Implementar lib/env.ts (validação Zod)
□ Implementar features/auth/ (use cases)
□ Implementar repositories/user.repository.ts
□ Implementar app/api/auth/* (route handlers)
□ Implementar app/(auth)/login, register, forgot-password
□ Implementar middleware.ts (JWT verification)
□ Implementar hooks/useAuth.ts
□ Testes unitários: auth validators, user repository
```

### Critérios de Aceite

- [ ] Usuário consegue se cadastrar, confirmar email e fazer login
- [ ] Rotas protegidas redirecionam para login
- [ ] Perfil criado no DynamoDB após primeiro login
- [ ] Logs estruturados em todas as route handlers
- [ ] Deploy dev funcional com infra CDK

### Dependências
- Conta AWS com permissões IAM
- Bedrock habilitado na região (para fases futuras)

---

## 3. Fase 2 — Upload e Parsing de Currículo

**Semanas 3–4 | Prioridade: P0**

### Objetivo
Permitir upload de PDF, extração de texto e parsing estruturado via IA.

### Entregáveis

| # | Entregável | Detalhes |
|---|---|---|
| 2.1 | Presigned URL flow | POST upload-url → PUT S3 → POST process |
| 2.2 | Textract integration | Extração de texto de PDF |
| 2.3 | Resume parser prompt | Claude parse → JSON estruturado |
| 2.4 | Resume repository | CRUD + status tracking |
| 2.5 | Upload UI | Drag-and-drop, progress, preview |
| 2.6 | Resume view/edit | Visualização e edição de dados parseados |
| 2.7 | S3 service | Presigned URLs, delete, metadata |

### Tarefas Técnicas

```
□ Implementar services/s3.service.ts
□ Implementar services/textract.service.ts
□ Implementar services/bedrock.service.ts
□ Implementar features/resume/prompts/resume-parser.prompt.ts
□ Implementar features/resume/parse-resume.use-case.ts
□ Implementar repositories/resume.repository.ts
□ Implementar app/api/resume/upload-url/route.ts
□ Implementar app/api/resume/route.ts (POST, GET)
□ Implementar app/api/resume/[id]/route.ts (GET, PATCH, DELETE)
□ Implementar validators/resume.schema.ts
□ Implementar app/(dashboard)/resume/page.tsx
□ Componentes: ResumeUploader, ResumePreview, ResumeEditor
□ Loading states: uploading, processing, parsed, error
□ Empty state: "Faça upload do seu currículo"
□ Testes: resume parser prompt, S3 service mock, repository
```

### Critérios de Aceite

- [ ] Upload PDF até 5MB funcional via presigned URL
- [ ] Textract extrai texto corretamente
- [ ] Claude parseia currículo em JSON estruturado
- [ ] Dados exibidos em UI editável
- [ ] Re-upload substitui currículo anterior
- [ ] Pipeline completo em ≤ 30s

### Dependências
- Fase 1 completa (auth + infra S3 + DynamoDB)
- Bedrock habilitado

---

## 4. Fase 3 — Vaga e Análise de Compatibilidade

**Semanas 5–6 | Prioridade: P0**

### Objetivo
Cadastro de vagas e análise automática de compatibilidade currículo × vaga.

### Entregáveis

| # | Entregável | Detalhes |
|---|---|---|
| 3.1 | Job CRUD | APIs + UI para gestão de vagas |
| 3.2 | Analysis prompt | Claude análise de compatibilidade |
| 3.3 | Analysis repository | Persistência de análises |
| 3.4 | Analysis UI | Score gauge, listas fortes/fracos/ausentes |
| 3.5 | Job form | React Hook Form + Zod + tags input |

### Tarefas Técnicas

```
□ Implementar repositories/job.repository.ts
□ Implementar features/job/ (CRUD use cases)
□ Implementar features/analysis/prompts/compatibility-analysis.prompt.ts
□ Implementar features/analysis/analyze-compatibility.use-case.ts
□ Implementar repositories/analysis (queries no job repository ou dedicado)
□ Implementar app/api/jobs/route.ts (POST, GET)
□ Implementar app/api/jobs/[id]/route.ts (GET, PATCH, DELETE)
□ Implementar app/api/jobs/[id]/analysis/route.ts (POST, GET)
□ Implementar validators/job.schema.ts
□ Implementar validators/analysis-response.schema.ts
□ Implementar app/(dashboard)/jobs/page.tsx (lista + form)
□ Implementar app/(dashboard)/jobs/[id]/analysis/page.tsx
□ Componentes: JobForm, JobCard, MatchScoreGauge, AnalysisBreakdown
□ Testes: analysis prompt, compatibility use case, job validators
```

### Critérios de Aceite

- [ ] CRUD de vagas funcional
- [ ] Análise gera score 0–100 com breakdown
- [ ] Pontos fortes/fracos/ausentes/recomendações exibidos
- [ ] Análise persistida e recuperável
- [ ] UI visual com gauge e listas categorizadas
- [ ] Análise gerada em ≤ 15s

### Dependências
- Fase 2 completa (currículo parseado)
- Bedrock service funcional

---

## 5. Fase 4 — Gerador de Perguntas e Simulador

**Semanas 7–8 | Prioridade: P0**

### Objetivo
Gerar perguntas personalizadas e implementar fluxo completo de simulação de entrevista.

### Entregáveis

| # | Entregável | Detalhes |
|---|---|---|
| 4.1 | Question generator | Prompt + use case para geração |
| 4.2 | Interview session | CRUD sessão + perguntas + respostas |
| 4.3 | Interview simulator UI | Fluxo sequencial pergunta → resposta |
| 4.4 | Auto-save | Persistência de respostas parciais |
| 4.5 | Session config UI | Seleção vaga, tipo, quantidade, seniority |

### Tarefas Técnicas

```
□ Implementar features/interview/prompts/question-generator.prompt.ts
□ Implementar features/interview/generate-questions.use-case.ts
□ Implementar features/interview/create-session.use-case.ts
□ Implementar features/interview/submit-answer.use-case.ts
□ Implementar repositories/interview.repository.ts
□ Implementar app/api/questions/generate/route.ts
□ Implementar app/api/interview/route.ts (POST, GET)
□ Implementar app/api/interview/[id]/route.ts (GET)
□ Implementar app/api/interview/[id]/answers/route.ts (POST)
□ Implementar app/api/interview/[id]/complete/route.ts (POST)
□ Implementar app/api/interview/[id]/questions/route.ts (GET)
□ Implementar validators/interview.schema.ts
□ Implementar app/(dashboard)/interview/new/page.tsx (config)
□ Implementar app/(dashboard)/interview/[id]/page.tsx (simulador)
□ Componentes: SessionConfig, QuestionCard, AnswerEditor, ProgressBar
□ Auto-save com debounce (30s)
□ Timer opcional por pergunta
□ Testes: question generator, session flow, answer submission
```

### Critérios de Aceite

- [ ] Geração de 5–20 perguntas por tipo/nível
- [ ] Fluxo sequencial funcional (pergunta → resposta → próxima)
- [ ] Progress bar atualizada em tempo real
- [ ] Respostas persistidas (auto-save)
- [ ] Sessão pausável e retomável
- [ ] Finalização dispara status EVALUATING

### Dependências
- Fase 3 completa (vaga + análise)
- Currículo parseado disponível

---

## 6. Fase 5 — Avaliação por IA

**Semanas 9–10 | Prioridade: P0**

### Objetivo
Avaliar respostas da entrevista com feedback detalhado, scores e resposta modelo.

### Entregáveis

| # | Entregável | Detalhes |
|---|---|---|
| 5.1 | Answer evaluator prompt | Avaliação por 5 critérios |
| 5.2 | Evaluation use case | Orquestração Bedrock + persistência |
| 5.3 | Result UI | Scores, feedback, resposta modelo |
| 5.4 | User stats update | Atualizar stats no perfil do usuário |

### Tarefas Técnicas

```
□ Implementar features/evaluation/prompts/answer-evaluator.prompt.ts
□ Implementar features/evaluation/evaluate-session.use-case.ts
□ Implementar validators/feedback-response.schema.ts
□ Implementar app/api/interview/[id]/evaluate/route.ts (POST)
□ Implementar app/api/interview/[id]/result/route.ts (GET)
□ Implementar app/(dashboard)/interview/[id]/result/page.tsx
□ Componentes: ScoreCard, CriteriaRadar, FeedbackList, ModelAnswer
□ Polling UI enquanto status = EVALUATING
□ Atualizar user.stats (totalInterviews, averageScore)
□ Testes: evaluator prompt, feedback validation, stats calculation
```

### Critérios de Aceite

- [ ] Avaliação por 5 critérios (0–10 cada)
- [ ] Score geral calculado corretamente
- [ ] Feedback específico por pergunta
- [ ] Resposta modelo sugerida quando aplicável
- [ ] Avaliação completa em ≤ 30s (10 perguntas)
- [ ] Stats do usuário atualizadas

### Dependências
- Fase 4 completa (sessão com respostas)
- Bedrock service funcional

---

## 7. Fase 6 — Plano de Estudos e Dashboard

**Semanas 11–12 | Prioridade: P0/P1**

### Objetivo
Dashboard com métricas de evolução e plano de estudos personalizado.

### Entregáveis

| # | Entregável | Detalhes |
|---|---|---|
| 6.1 | Study plan generator | Prompt + use case (4 semanas) |
| 6.2 | Study plan UI | Timeline semanal + checkboxes |
| 6.3 | Dashboard stats API | Métricas agregadas |
| 6.4 | Dashboard UI | Gráficos, histórico, competências |
| 6.5 | Observabilidade | CloudWatch dashboards + alarmes |

### Tarefas Técnicas

```
□ Implementar features/study-plan/prompts/study-plan-generator.prompt.ts
□ Implementar features/study-plan/generate-plan.use-case.ts
□ Implementar features/study-plan/update-topic.use-case.ts
□ Implementar repositories/study-plan.repository.ts
□ Implementar app/api/study-plan/route.ts (POST, GET)
□ Implementar app/api/study-plan/[id]/route.ts (GET)
□ Implementar app/api/study-plan/[id]/topics/[topicId]/route.ts (PATCH)
□ Implementar app/api/dashboard/stats/route.ts (GET)
□ Implementar features/dashboard/get-stats.use-case.ts
□ Implementar app/(dashboard)/dashboard/page.tsx
□ Implementar app/(dashboard)/study-plan/page.tsx
□ Componentes: StatsCards, ScoreChart, RecentSessions, StrengthWeakness
□ Componentes: StudyPlanTimeline, TopicCheckbox
□ Deploy MonitoringStack (CloudWatch)
□ Implementar utils/logger.ts (structured JSON)
□ Implementar middleware de métricas (request duration, error count)
□ Empty states para dashboard sem dados
□ Skeleton loading em todas as telas
□ Testes: study plan generator, dashboard stats aggregation
```

### Critérios de Aceite

- [ ] Dashboard exibe métricas corretas
- [ ] Gráfico de evolução temporal funcional
- [ ] Top strengths/weaknesses calculados
- [ ] Plano de 4 semanas gerado com base na análise
- [ ] Tópicos marcáveis como concluídos
- [ ] CloudWatch dashboard operacional
- [ ] Alarmes configurados (error rate, latency)

### Dependências
- Fase 5 completa (avaliações com scores)
- Análise de compatibilidade disponível

---

## 8. Fase 7 — Infraestrutura, Testes e Deploy

**Semanas 13–14 | Prioridade: P0**

### Objetivo
Finalizar infraestrutura prod, testes integrados, otimizações e deploy em produção.

### Entregáveis

| # | Entregável | Detalhes |
|---|---|---|
| 7.1 | CDK prod deploy | Todas stacks em prod |
| 7.2 | CI/CD pipeline | GitHub Actions (staging + prod) |
| 7.3 | E2E tests | Fluxo completo automatizado |
| 7.4 | Performance | Otimizações de bundle e API |
| 7.5 | Security review | IAM audit, input sanitization |
| 7.6 | Deploy prod | Amplify/ECS em produção |
| 7.7 | Documentação | README, runbook operacional |

### Tarefas Técnicas

```
□ Deploy CDK prod: cdk deploy --all -c environment=prod
□ Configurar Amplify Hosting (ou ECS Fargate)
□ Configurar domínio + SSL (Route 53 + ACM)
□ Configurar WAF rules
□ Implementar .github/workflows/deploy.yml
□ Implementar .github/workflows/test.yml
□ E2E tests com Playwright:
  - Fluxo auth completo
  - Upload currículo (mock)
  - Criar vaga + análise
  - Simular entrevista + avaliação
  - Dashboard + plano de estudos
□ Performance audit (Lighthouse ≥ 90)
□ Bundle analysis e code splitting
□ Security: OWASP top 10 checklist
□ Rate limiting em produção
□ Health check endpoint /api/health
□ README.md com setup instructions
□ Runbook: deploy, rollback, incident response
□ Load test básico (k6 ou Artillery): 100 concurrent users
□ Backup verification (DynamoDB PITR)
```

### Critérios de Aceite

- [ ] Deploy prod funcional com domínio customizado
- [ ] CI/CD pipeline operacional
- [ ] E2E tests passando (> 90% coverage fluxos críticos)
- [ ] Lighthouse Performance ≥ 90
- [ ] Error rate < 0.5% em staging
- [ ] Health check respondendo em prod
- [ ] Alarmes CloudWatch ativos
- [ ] Documentação completa para onboarding

### Dependências
- Todas as fases anteriores completas
- Domínio registrado
- Conta AWS prod configurada

---

## 9. Matriz de Prioridades

```mermaid
quadrantChart
    title Priorização de Features
    x-axis Baixo Esforço --> Alto Esforço
    y-axis Baixo Impacto --> Alto Impacto
    quadrant-1 Fazer Primeiro
    quadrant-2 Planejar
    quadrant-3 Backlog
    quadrant-4 Quick Wins

    Auth: [0.3, 0.95]
    Upload CV: [0.5, 0.9]
    Análise: [0.6, 0.85]
    Simulador: [0.7, 0.95]
    Avaliação IA: [0.75, 0.9]
    Dashboard: [0.5, 0.7]
    Plano Estudos: [0.55, 0.75]
    Pagamentos: [0.8, 0.6]
    Vídeo Entrevista: [0.9, 0.5]
```

---

## 10. Riscos por Fase

| Fase | Risco | Impacto | Mitigação |
|---|---|---|---|
| 1 | Cognito config complexa | Médio | Seguir ADR-002, testar cedo |
| 2 | Textract falha em PDFs escaneados | Alto | Fallback: Claude Vision (futuro) |
| 2 | Parsing impreciso | Médio | UI de edição manual |
| 3 | Score inconsistente | Alto | Prompts versionados + testes |
| 4 | Perguntas repetitivas | Médio | Contexto de sessões anteriores |
| 5 | Latência Bedrock > 30s | Alto | Loading UX + timeout + retry |
| 5 | Feedback genérico | Médio | Prompt exige citações da resposta |
| 6 | Dashboard lento com muitos dados | Médio | Paginação + denormalização stats |
| 7 | Deploy prod issues | Alto | Staging espelho + rollback plan |

---

## 11. Métricas de Progresso

### Por Fase

| Fase | Story Points | Velocity Target | Done Criteria |
|---|---|---|---|
| 1 | 34 | 17 pts/semana | Auth E2E funcional |
| 2 | 28 | 14 pts/semana | Upload + parse E2E |
| 3 | 26 | 13 pts/semana | Análise E2E |
| 4 | 32 | 16 pts/semana | Simulador E2E |
| 5 | 24 | 12 pts/semana | Avaliação E2E |
| 6 | 30 | 15 pts/semana | Dashboard + plano E2E |
| 7 | 22 | 11 pts/semana | Deploy prod |
| **Total** | **196** | — | **MVP completo** |

### Definition of Done (DoD)

- [ ] Código revisado (PR approved)
- [ ] Testes unitários passando
- [ ] Validators Zod FE + BE
- [ ] Logs estruturados implementados
- [ ] UI responsiva (mobile + desktop)
- [ ] Empty states e error states
- [ ] Skeleton loading
- [ ] Documentação inline (JSDoc em use cases)
- [ ] Deploy staging funcional

---

## 12. Pós-MVP (v2.0 Backlog)

| Feature | Prioridade | Estimativa |
|---|---|---|
| Planos Free / Pro (Stripe) | P0 | 4 semanas |
| Integração LinkedIn | P1 | 3 semanas |
| Entrevista por voz | P2 | 6 semanas |
| Multi-idioma (EN) | P2 | 2 semanas |
| Gamificação (badges) | P3 | 2 semanas |
| API pública | P2 | 4 semanas |
| White-label B2B | P3 | 8 semanas |
| Mobile app (React Native) | P3 | 12 semanas |

---

## 13. Equipe Sugerida

| Papel | Alocação | Fases Principais |
|---|---|---|
| Tech Lead / Architect | 100% | Todas |
| Full Stack Developer | 100% | 1–6 |
| Frontend Developer | 100% | 1–2, 4–6 |
| DevOps / Infra | 50% | 1, 7 |
| QA Engineer | 50% | 3–7 |
| Product Owner | 25% | Todas (review) |

---

## 14. Cerimônias

| Cerimônia | Frequência | Duração | Participantes |
|---|---|---|---|
| Daily Standup | Diário | 15 min | Dev team |
| Sprint Planning | Bi-semanal | 2h | Dev + PO |
| Sprint Review | Bi-semanal | 1h | Dev + PO + Stakeholders |
| Retrospective | Bi-semanal | 1h | Dev team |
| Architecture Review | Por fase | 1h | Tech Lead + Devs |

---

## Histórico de Revisões

| Versão | Data | Autor | Alterações |
|---|---|---|---|
| 1.0.0 | 11/06/2026 | Equipe | Versão inicial do roadmap |
