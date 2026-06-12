# PRD — InterviewPilot

**Product Requirements Document**

| Campo | Valor |
|---|---|
| Produto | InterviewPilot |
| Versão | 1.0.0 |
| Status | Draft → Ready for Development |
| Autor | Equipe de Produto |
| Data | 11/06/2026 |
| Classificação | SaaS B2C — Preparação para Entrevistas Técnicas |

---

## 1. Resumo Executivo

**InterviewPilot** é uma plataforma SaaS de preparação para entrevistas técnicas que utiliza Inteligência Artificial (Amazon Bedrock / Claude Sonnet) para oferecer uma experiência personalizada de treinamento. O produto permite que candidatos façam upload de currículo, cadastrem vagas de interesse, recebam análise de compatibilidade, simulem entrevistas técnicas e comportamentais, obtenham feedback automatizado e recebam planos de estudo personalizados.

O produto será construído como aplicação full stack em **Next.js 15**, hospedada na **AWS**, com arquitetura escalável para suportar milhares de usuários simultâneos.

---

## 2. Problema

Candidatos a vagas de tecnologia enfrentam desafios recorrentes:

- **Falta de personalização**: plataformas genéricas não consideram o currículo nem a vaga específica.
- **Feedback insuficiente**: simuladores existentes não avaliam profundidade técnica, clareza ou estrutura de resposta.
- **Preparação fragmentada**: currículo, vaga, perguntas e plano de estudos ficam em ferramentas separadas.
- **Barreira de acesso**: mentores e mock interviews humanos são caros e difíceis de escalar.
- **Ausência de métricas**: candidatos não conseguem medir evolução ao longo do tempo.

---

## 3. Objetivos do Produto

### 3.1 Objetivos de Negócio

| Objetivo | Métrica | Meta (12 meses) |
|---|---|---|
| Aquisição de usuários | MAU (Monthly Active Users) | 5.000 |
| Retenção | Retenção D30 | ≥ 35% |
| Engajamento | Entrevistas simuladas/usuário/mês | ≥ 3 |
| Satisfação | NPS | ≥ 45 |
| Conversão | Free → Paid (fase futura) | ≥ 8% |

### 3.2 Objetivos de Produto

1. Reduzir tempo de preparação para entrevistas em 40%.
2. Aumentar confiança do candidato através de feedback acionável.
3. Oferecer análise objetiva de compatibilidade currículo × vaga.
4. Gerar planos de estudo personalizados com base em lacunas identificadas.
5. Prover dashboard com evolução de desempenho ao longo do tempo.

### 3.3 Objetivos Técnicos

1. Disponibilidade ≥ 99,9% (SLA).
2. Tempo de resposta de APIs ≤ 500ms (P95), exceto operações de IA (≤ 15s P95).
3. Suporte a 1.000 requisições simultâneas.
4. Conformidade com LGPD para dados pessoais.
5. Logs estruturados e observabilidade end-to-end.

---

## 4. Personas

### 4.1 Persona Primária — Lucas, Desenvolvedor Pleno

| Atributo | Descrição |
|---|---|
| Idade | 28 anos |
| Cargo atual | Desenvolvedor Full Stack Pleno |
| Objetivo | Migrar para vaga Sênior em empresa de produto |
| Dor | Não sabe quais gaps técnicos priorizar |
| Comportamento | Estuda 1–2h/dia, usa LinkedIn e GitHub |
| Expectativa | Feedback objetivo e plano de estudo semanal |

### 4.2 Persona Secundária — Ana, Desenvolvedora Júnior

| Atributo | Descrição |
|---|---|
| Idade | 23 anos |
| Cargo atual | Estagiária / Júnior |
| Objetivo | Primeira vaga CLT em startup |
| Dor | Nunca fez entrevista técnica formal |
| Comportamento | Consome conteúdo no YouTube e Discord |
| Expectativa | Simulações guiadas com perguntas de nível júnior |

### 4.3 Persona Terciária — Ricardo, Tech Lead em transição

| Atributo | Descrição |
|---|---|
| Idade | 35 anos |
| Cargo atual | Tech Lead |
| Objetivo | Vaga de Staff/Principal Engineer |
| Dor | Precisa praticar system design e liderança |
| Comportamento | Tem pouco tempo; quer eficiência máxima |
| Expectativa | Perguntas avançadas + avaliação de arquitetura |

---

## 5. Escopo do Produto

### 5.1 In Scope (MVP — v1.0)

- Autenticação completa (cadastro, login, recuperação de senha)
- Upload e parsing de currículo PDF
- Cadastro de vagas
- Análise de compatibilidade currículo × vaga
- Geração de perguntas técnicas, system design e comportamentais
- Simulador de entrevista com fluxo sequencial
- Avaliação por IA com score e feedback detalhado
- Plano de estudos personalizado (4 semanas)
- Dashboard com métricas e histórico
- Infraestrutura AWS com CDK
- Observabilidade com CloudWatch

### 5.2 Out of Scope (v1.0)

- Pagamentos / assinaturas (Stripe)
- Entrevistas em vídeo / áudio
- Marketplace de mentores
- App mobile nativo (iOS/Android)
- Integração com LinkedIn / GitHub
- Multi-idioma (apenas PT-BR no MVP)
- White-label para empresas (B2B)
- Gamificação (badges, rankings)

### 5.3 Futuro (v2.0+)

- Planos Free / Pro / Enterprise
- Integração LinkedIn para importação de perfil
- Entrevista por voz com transcrição
- Comparativo de mercado salarial
- Certificados de conclusão de plano de estudos
- API pública para parceiros

---

## 6. Requisitos Funcionais

### RF-01 — Autenticação

| ID | Requisito | Prioridade |
|---|---|---|
| RF-01.1 | Cadastro com email e senha via AWS Cognito | P0 |
| RF-01.2 | Login com retorno de tokens JWT (access, refresh, id) | P0 |
| RF-01.3 | Recuperação de senha por email | P0 |
| RF-01.4 | Verificação de email no cadastro | P0 |
| RF-01.5 | Rotas protegidas via middleware Next.js | P0 |
| RF-01.6 | Refresh automático de token | P1 |
| RF-01.7 | Logout com invalidação de sessão | P0 |

**Critérios de Aceite:**
- Usuário consegue se cadastrar, confirmar email e fazer login em < 2 minutos.
- Rotas `/dashboard/*` redirecionam para `/login` se não autenticado.
- Senha deve atender política Cognito: mínimo 8 caracteres, maiúscula, minúscula, número e caractere especial.

---

### RF-02 — Dashboard

| ID | Requisito | Prioridade |
|---|---|---|
| RF-02.1 | Exibir total de entrevistas realizadas | P0 |
| RF-02.2 | Exibir média de pontuação geral | P0 |
| RF-02.3 | Listar histórico recente (últimas 10 sessões) | P0 |
| RF-02.4 | Gráfico de evolução de desempenho (últimos 30 dias) | P1 |
| RF-02.5 | Top 5 competências mais fortes | P1 |
| RF-02.6 | Top 5 competências a desenvolver | P1 |
| RF-02.7 | Atalhos para ações principais (nova entrevista, upload currículo) | P0 |
| RF-02.8 | Empty state quando usuário não possui dados | P0 |

**Critérios de Aceite:**
- Dashboard carrega em ≤ 2s com skeleton loading.
- Dados refletem sessões concluídas do usuário autenticado.
- Gráfico exibe eixo temporal com scores por sessão.

---

### RF-03 — Upload de Currículo

| ID | Requisito | Prioridade |
|---|---|---|
| RF-03.1 | Upload de arquivo PDF (máx. 5MB) | P0 |
| RF-03.2 | Validação de tipo MIME (`application/pdf`) | P0 |
| RF-03.3 | Armazenamento seguro no S3 com prefixo por usuário | P0 |
| RF-03.4 | Extração de texto via Amazon Textract | P0 |
| RF-03.5 | Parsing estruturado via Claude (nome, email, telefone, experiências, formação, skills, certificações) | P0 |
| RF-03.6 | Persistência de metadados no DynamoDB | P0 |
| RF-03.7 | Visualização do currículo parseado | P0 |
| RF-03.8 | Re-upload substituindo currículo anterior | P1 |
| RF-03.9 | Indicador de progresso durante processamento | P0 |

**Critérios de Aceite:**
- Upload completo (S3 + Textract + parsing) em ≤ 30s para PDF de até 5MB.
- Campos extraídos exibidos em formulário editável.
- Erro claro se PDF estiver corrompido ou ilegível.

---

### RF-04 — Cadastro de Vaga

| ID | Requisito | Prioridade |
|---|---|---|
| RF-04.1 | Formulário com cargo, empresa, descrição, tecnologias e senioridade | P0 |
| RF-04.2 | Validação com Zod no frontend e backend | P0 |
| RF-04.3 | Persistência no DynamoDB vinculada ao usuário | P0 |
| RF-04.4 | Listagem de vagas cadastradas | P0 |
| RF-04.5 | Edição e exclusão de vaga | P1 |
| RF-04.6 | Seleção de senioridade: Júnior, Pleno, Sênior | P0 |

**Critérios de Aceite:**
- Descrição da vaga aceita texto livre (mín. 100 caracteres).
- Tecnologias exigidas como tags/chips editáveis.
- Vaga vinculada exclusivamente ao usuário autenticado.

---

### RF-05 — Análise de Compatibilidade

| ID | Requisito | Prioridade |
|---|---|---|
| RF-05.1 | Comparar currículo parseado com vaga selecionada | P0 |
| RF-05.2 | Gerar score de compatibilidade (0–100) | P0 |
| RF-05.3 | Identificar pontos fortes | P0 |
| RF-05.4 | Identificar pontos fracos | P0 |
| RF-05.5 | Listar habilidades ausentes | P0 |
| RF-05.6 | Gerar recomendações acionáveis | P0 |
| RF-05.7 | Exibir resultado em UI visual (gauge + listas) | P0 |
| RF-05.8 | Persistir análise para histórico | P1 |

**Estrutura de Resposta:**

```json
{
  "matchScore": 87,
  "pontosFortes": ["Experiência sólida com Node.js", "Conhecimento em AWS"],
  "pontosFracos": ["Pouca experiência com Kubernetes", "Sem projetos de system design em escala"],
  "habilidadesAusentes": ["GraphQL", "Terraform", "Event-Driven Architecture"],
  "recomendacoes": [
    "Estudar fundamentos de Kubernetes e orquestração de containers",
    "Praticar system design com foco em escalabilidade horizontal"
  ]
}
```

**Critérios de Aceite:**
- Análise gerada em ≤ 15s.
- Score justificado com evidências do currículo.
- Usuário sem currículo recebe mensagem orientando upload.

---

### RF-06 — Gerador de Perguntas

| ID | Requisito | Prioridade |
|---|---|---|
| RF-06.1 | Gerar perguntas técnicas baseadas em tecnologias da vaga | P0 |
| RF-06.2 | Gerar perguntas de system design | P0 |
| RF-06.3 | Gerar perguntas comportamentais (STAR, Leadership Principles) | P0 |
| RF-06.4 | Filtrar por nível: Júnior, Pleno, Sênior | P0 |
| RF-06.5 | Configurar quantidade de perguntas por tipo | P1 |
| RF-06.6 | Perguntas contextualizadas com currículo e vaga | P0 |

**Tipos de Pergunta:**

| Tipo | Exemplos de Tópicos |
|---|---|
| Técnica | Node.js, React, Next.js, AWS, Docker, SQL/NoSQL |
| System Design | Escalabilidade, filas, cache, microsserviços, observabilidade |
| Comportamental | STAR, liderança, conflitos, prazos, trabalho em equipe |

**Critérios de Aceite:**
- Mínimo 5 perguntas por sessão (configurável: 5, 10, 15).
- Perguntas não repetidas em sessões consecutivas para mesma vaga.
- Cada pergunta possui tipo, dificuldade e tempo sugerido de resposta.

---

### RF-07 — Simulador de Entrevista

| ID | Requisito | Prioridade |
|---|---|---|
| RF-07.1 | Fluxo sequencial: pergunta → resposta → próxima | P0 |
| RF-07.2 | Timer opcional por pergunta | P1 |
| RF-07.3 | Campo de resposta com suporte a texto longo (markdown) | P0 |
| RF-07.4 | Indicador de progresso (pergunta X de Y) | P0 |
| RF-07.5 | Salvar respostas parciais (auto-save) | P1 |
| RF-07.6 | Finalizar sessão e submeter para avaliação | P0 |
| RF-07.7 | Registrar histórico completo da sessão | P0 |

**Critérios de Aceite:**
- Usuário pode pausar e retomar sessão inacabada.
- Respostas persistidas mesmo se navegador fechar (auto-save a cada 30s).
- Sessão concluída dispara avaliação automaticamente.

---

### RF-08 — Avaliação por IA

| ID | Requisito | Prioridade |
|---|---|---|
| RF-08.1 | Avaliar precisão técnica (0–10) | P0 |
| RF-08.2 | Avaliar clareza na comunicação (0–10) | P0 |
| RF-08.3 | Avaliar profundidade da resposta (0–10) | P0 |
| RF-08.4 | Avaliar organização do raciocínio (0–10) | P0 |
| RF-08.5 | Avaliar confiança demonstrada (0–10) | P0 |
| RF-08.6 | Calcular nota geral (média ponderada) | P0 |
| RF-08.7 | Listar pontos positivos por resposta | P0 |
| RF-08.8 | Listar oportunidades de melhoria | P0 |
| RF-08.9 | Exibir resposta modelo sugerida (quando aplicável) | P1 |

**Critérios de Aceite:**
- Avaliação completa em ≤ 30s para sessão com 10 perguntas.
- Feedback específico citando trechos da resposta do usuário.
- Score geral da sessão = média dos scores individuais.

---

### RF-09 — Plano de Estudos

| ID | Requisito | Prioridade |
|---|---|---|
| RF-09.1 | Gerar plano de 4 semanas baseado em lacunas | P0 |
| RF-09.2 | Organizar tópicos por semana com prioridade | P0 |
| RF-09.3 | Incluir recursos sugeridos (links, documentação) | P1 |
| RF-09.4 | Marcar tópicos como concluídos | P1 |
| RF-09.5 | Regenerar plano após nova análise | P1 |

**Estrutura de Exemplo:**

```json
{
  "planId": "uuid",
  "durationWeeks": 4,
  "weeks": [
    {
      "week": 1,
      "focus": "Fundamentos AWS",
      "topics": [
        { "name": "AWS Lambda", "priority": "high", "estimatedHours": 8 },
        { "name": "API Gateway", "priority": "high", "estimatedHours": 6 }
      ]
    }
  ]
}
```

**Critérios de Aceite:**
- Plano gerado com base na análise de compatibilidade mais recente.
- Cada semana contém 2–4 tópicos com estimativa de horas.
- Usuário pode marcar progresso visualmente.

---

## 7. Requisitos Não Funcionais

### RNF-01 — Performance

| Métrica | Target |
|---|---|
| First Contentful Paint | ≤ 1.5s |
| Time to Interactive | ≤ 3s |
| API P95 (CRUD) | ≤ 500ms |
| API P95 (IA) | ≤ 15s |
| Upload PDF (5MB) | ≤ 30s end-to-end |

### RNF-02 — Segurança

- Autenticação via AWS Cognito com MFA opcional (fase futura).
- Tokens JWT com expiração configurável.
- Dados sensíveis criptografados at-rest (S3 SSE-S3, DynamoDB encryption).
- HTTPS obrigatório em todas as comunicações.
- Rate limiting: 100 req/min por usuário autenticado.
- Sanitização de inputs (XSS, injection).
- Princípio do menor privilégio em IAM roles.

### RNF-03 — Escalabilidade

- Arquitetura serverless/stateless para escalar horizontalmente.
- DynamoDB on-demand billing para auto-scaling.
- S3 para armazenamento ilimitado de PDFs.
- CloudFront CDN para assets estáticos.

### RNF-04 — Disponibilidade

- SLA target: 99.9% uptime.
- Multi-AZ para DynamoDB e S3.
- Health checks e alarmes CloudWatch.
- Graceful degradation: se Bedrock indisponível, exibir mensagem e permitir retry.

### RNF-05 — Observabilidade

- Logs estruturados em JSON (requestId, userId, action, duration, status).
- Métricas customizadas: entrevistas/hora, latência Bedrock, erros por endpoint.
- Dashboards CloudWatch por ambiente (dev, staging, prod).
- Alertas para error rate > 1% e latência P99 > 10s.

### RNF-06 — Acessibilidade

- WCAG 2.1 Level AA.
- Navegação por teclado.
- Contraste mínimo 4.5:1.
- Labels em todos os campos de formulário.

### RNF-07 — Responsividade

- Mobile-first design.
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px).
- Funcional em Chrome, Firefox, Safari, Edge (últimas 2 versões).

---

## 8. User Stories

### Épico 1 — Autenticação

| ID | User Story | Critério de Aceite |
|---|---|---|
| US-01 | Como candidato, quero me cadastrar com email e senha para acessar a plataforma | Cadastro funcional com confirmação de email |
| US-02 | Como candidato, quero fazer login para acessar meu dashboard | Login retorna tokens e redireciona ao dashboard |
| US-03 | Como candidato, quero recuperar minha senha caso esqueça | Email de recuperação enviado em < 1 min |

### Épico 2 — Currículo

| ID | User Story | Critério de Aceite |
|---|---|---|
| US-04 | Como candidato, quero fazer upload do meu currículo em PDF | PDF armazenado e parseado com sucesso |
| US-05 | Como candidato, quero visualizar meu currículo parseado | Dados estruturados exibidos corretamente |
| US-06 | Como candidato, quero editar informações extraídas | Campos editáveis com persistência |

### Épico 3 — Vaga e Análise

| ID | User Story | Critério de Aceite |
|---|---|---|
| US-07 | Como candidato, quero cadastrar uma vaga de interesse | Vaga salva e listada no perfil |
| US-08 | Como candidato, quero ver meu score de compatibilidade | Score 0–100 com breakdown detalhado |
| US-09 | Como candidato, quero saber quais skills me faltam | Lista de habilidades ausentes exibida |

### Épico 4 — Entrevista

| ID | User Story | Critério de Aceite |
|---|---|---|
| US-10 | Como candidato, quero simular uma entrevista técnica | Fluxo completo pergunta → resposta funcional |
| US-11 | Como candidato, quero receber feedback da IA | Score e feedback por critério exibidos |
| US-12 | Como candidato, quero praticar perguntas comportamentais | Perguntas STAR geradas e avaliadas |

### Épico 5 — Evolução

| ID | User Story | Critério de Aceite |
|---|---|---|
| US-13 | Como candidato, quero ver minha evolução no dashboard | Gráfico temporal com scores |
| US-14 | Como candidato, quero um plano de estudos personalizado | Plano de 4 semanas gerado |
| US-15 | Como candidato, quero marcar tópicos como concluídos | Progresso visual atualizado |

---

## 9. Fluxos de Usuário

### 9.1 Fluxo Principal (Happy Path)

```mermaid
flowchart LR
    A[Cadastro/Login] --> B[Upload Currículo]
    B --> C[Cadastrar Vaga]
    C --> D[Análise Compatibilidade]
    D --> E[Gerar Perguntas]
    E --> F[Simular Entrevista]
    F --> G[Avaliação IA]
    G --> H[Plano de Estudos]
    H --> I[Dashboard Evolução]
    I --> F
```

### 9.2 Fluxo de Entrevista

```mermaid
flowchart TD
    Start[Selecionar Vaga] --> Config[Configurar Sessão]
    Config --> Gen[Gerar Perguntas]
    Gen --> Q1[Exibir Pergunta 1]
    Q1 --> A1[Usuário Responde]
    A1 --> Save1[Salvar Resposta]
    Save1 --> Next{Próxima?}
    Next -->|Sim| QN[Exibir Próxima]
    QN --> AN[Usuário Responde]
    AN --> SaveN[Salvar Resposta]
    SaveN --> Next
    Next -->|Não| Eval[Avaliar com IA]
    Eval --> Result[Exibir Resultado]
    Result --> Plan[Gerar Plano de Estudos]
```

---

## 10. Telas

| Tela | Rota | Descrição |
|---|---|---|
| Login | `/login` | Formulário email/senha + link recuperação |
| Cadastro | `/register` | Formulário cadastro + confirmação |
| Recuperar Senha | `/forgot-password` | Formulário email + código + nova senha |
| Dashboard | `/dashboard` | Métricas, gráficos, atalhos |
| Upload Currículo | `/dashboard/resume` | Drag-and-drop PDF + preview parseado |
| Vagas | `/dashboard/jobs` | Lista + formulário CRUD |
| Análise | `/dashboard/jobs/[id]/analysis` | Score gauge + breakdown |
| Configurar Entrevista | `/dashboard/interview/new` | Seleção vaga, tipo, quantidade |
| Simulador | `/dashboard/interview/[id]` | Pergunta + resposta + progresso |
| Resultado | `/dashboard/interview/[id]/result` | Scores + feedback detalhado |
| Plano de Estudos | `/dashboard/study-plan` | Timeline 4 semanas + checkboxes |

---

## 11. Integrações

| Serviço | Propósito | Tipo |
|---|---|---|
| AWS Cognito | Autenticação e autorização | SDK + JWT |
| Amazon S3 | Armazenamento de PDFs | Presigned URLs |
| Amazon Textract | Extração de texto de PDFs | Async API |
| Amazon Bedrock | Inferência Claude Sonnet | InvokeModel API |
| DynamoDB | Persistência de dados | AWS SDK v3 |
| CloudWatch | Logs, métricas, alarmes | SDK + Embedded Metric Format |

---

## 12. Métricas de Sucesso (KPIs)

### Produto

| KPI | Fórmula | Meta MVP |
|---|---|---|
| Activation Rate | Usuários com currículo + 1 entrevista / Total cadastros | ≥ 40% |
| Session Completion Rate | Sessões concluídas / Sessões iniciadas | ≥ 70% |
| Avg Session Score | Média de scores gerais | Baseline → +10% em 30 dias |
| Study Plan Adoption | Usuários com plano gerado / Total ativos | ≥ 50% |

### Técnico

| KPI | Meta |
|---|---|
| Uptime | ≥ 99.9% |
| Error Rate | ≤ 0.5% |
| Bedrock Latency P95 | ≤ 15s |
| API Latency P95 | ≤ 500ms |

---

## 13. Riscos e Mitigações

| Risco | Impacto | Probabilidade | Mitigação |
|---|---|---|---|
| Qualidade inconsistente das respostas da IA | Alto | Média | Prompts versionados, testes automatizados, fallback |
| Custo elevado Bedrock em escala | Alto | Média | Cache de análises, rate limiting, tiering futuro |
| Parsing impreciso de currículos | Médio | Alta | Edição manual pós-parse, feedback loop |
| Latência alta em operações de IA | Médio | Média | Loading states, streaming, timeout + retry |
| Conformidade LGPD | Alto | Baixa | Consentimento explícito, direito ao esquecimento |
| Dependência de região Bedrock | Médio | Baixa | Multi-region fallback, fila de retry |

---

## 14. Dependências

| Dependência | Responsável | Status |
|---|---|---|
| Conta AWS com Bedrock habilitado | DevOps | Pendente |
| Domínio e certificado SSL | DevOps | Pendente |
| Políticas IAM mínimas | DevOps | Pendente |
| Design system (shadcn/ui) | Frontend | Disponível |
| Ambiente de staging | DevOps | Pendente |

---

## 15. Glossário

| Termo | Definição |
|---|---|
| Match Score | Pontuação 0–100 de compatibilidade currículo × vaga |
| Sessão | Uma simulação completa de entrevista |
| STAR | Situation, Task, Action, Result — metodologia comportamental |
| Single Table Design | Padrão DynamoDB com múltiplas entidades em uma tabela |
| Presigned URL | URL temporária para upload/download direto no S3 |
| Route Handler | Endpoint API do Next.js App Router |

---

## 16. Aprovações

| Papel | Nome | Data | Status |
|---|---|---|---|
| Product Owner | — | — | Pendente |
| Tech Lead | — | — | Pendente |
| UX Designer | — | — | Pendente |
| QA Lead | — | — | Pendente |

---

## 17. Histórico de Revisões

| Versão | Data | Autor | Alterações |
|---|---|---|---|
| 1.0.0 | 11/06/2026 | Equipe | Versão inicial do PRD |
