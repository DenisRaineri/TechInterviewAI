/**
 * Fixture responses for local dev (MOCK_SERVICES=true).
 * Bedrock calls are intercepted here — no AWS required.
 */

export const MOCK_RESUME_RAW_TEXT = `
João da Silva
joao.silva@email.com | (11) 98765-4321 | São Paulo, SP
linkedin.com/in/joaosilva | github.com/joaosilva

RESUMO PROFISSIONAL
Desenvolvedor Full Stack com 6 anos de experiência em construção de sistemas web escaláveis.
Especialista em Node.js, React e AWS com foco em boas práticas e entrega de valor.

EXPERIÊNCIA
Empresa ABC Tecnologia — Desenvolvedor Senior (Jan 2022 – Atual)
- Liderou migração de monolito para microserviços com Node.js e AWS Lambda
- Reduziu latência média das APIs em 40% com caching via ElastiCache
- Implementou pipeline CI/CD com GitHub Actions e AWS CodeDeploy
Tecnologias: Node.js, TypeScript, React, AWS (Lambda, DynamoDB, S3, SQS), Docker

Startup XYZ — Desenvolvedor Pleno (Mar 2019 – Dez 2021)
- Desenvolveu feature de pagamentos integrada ao Stripe e Pix
- Criou dashboard analytics com React e D3.js para 50k usuários
- Colaborou com squad ágil usando Scrum e pair programming
Tecnologias: React, Node.js, PostgreSQL, Redis, Stripe API

Freelancer — Desenvolvedor Junior (Jun 2018 – Fev 2019)
- Desenvolveu landing pages e e-commerces com WordPress e WooCommerce
Tecnologias: JavaScript, PHP, MySQL, WordPress

EDUCAÇÃO
Universidade Estadual de São Paulo — Bacharelado em Ciência da Computação (2014–2018)

CERTIFICAÇÕES
AWS Certified Developer – Associate (2023)
AWS Certified Solutions Architect – Associate (2022)

HABILIDADES
TypeScript, JavaScript, Node.js, React, Next.js, PostgreSQL, DynamoDB, MongoDB,
AWS (Lambda, S3, EC2, ECS, SQS, SNS, CloudFormation, CDK), Docker, Kubernetes,
Git, CI/CD, REST APIs, GraphQL, Redis, Terraform
`.trim();

export const MOCK_PARSED_RESUME = JSON.stringify({
  name: 'João da Silva',
  email: 'joao.silva@email.com',
  phone: '(11) 98765-4321',
  summary:
    'Desenvolvedor Full Stack com 6 anos de experiência em construção de sistemas web escaláveis. Especialista em Node.js, React e AWS com foco em boas práticas e entrega de valor.',
  experiences: [
    {
      company: 'Empresa ABC Tecnologia',
      role: 'Desenvolvedor Senior',
      startDate: '2022-01',
      endDate: null,
      description:
        'Liderou migração de monolito para microserviços. Reduziu latência em 40%. Implementou CI/CD.',
      technologies: ['Node.js', 'TypeScript', 'React', 'AWS Lambda', 'DynamoDB', 'S3', 'Docker'],
    },
    {
      company: 'Startup XYZ',
      role: 'Desenvolvedor Pleno',
      startDate: '2019-03',
      endDate: '2021-12',
      description: 'Desenvolveu feature de pagamentos. Criou dashboard analytics com React e D3.js.',
      technologies: ['React', 'Node.js', 'PostgreSQL', 'Redis', 'Stripe API'],
    },
    {
      company: 'Freelancer',
      role: 'Desenvolvedor Junior',
      startDate: '2018-06',
      endDate: '2019-02',
      description: 'Desenvolveu landing pages e e-commerces.',
      technologies: ['JavaScript', 'PHP', 'MySQL', 'WordPress'],
    },
  ],
  education: [
    {
      institution: 'Universidade Estadual de São Paulo',
      degree: 'Bacharelado em Ciência da Computação',
      startDate: '2014',
      endDate: '2018',
    },
  ],
  skills: [
    'TypeScript',
    'JavaScript',
    'Node.js',
    'React',
    'Next.js',
    'PostgreSQL',
    'DynamoDB',
    'MongoDB',
    'AWS Lambda',
    'S3',
    'EC2',
    'ECS',
    'SQS',
    'SNS',
    'Docker',
    'Kubernetes',
    'Git',
    'REST APIs',
    'GraphQL',
    'Redis',
    'Terraform',
  ],
  certifications: [
    { name: 'AWS Certified Developer – Associate', issuer: 'Amazon Web Services', date: '2023' },
    {
      name: 'AWS Certified Solutions Architect – Associate',
      issuer: 'Amazon Web Services',
      date: '2022',
    },
  ],
});

export const MOCK_ANALYSIS = JSON.stringify({
  matchScore: 82,
  pontosFortes: [
    'Sólida experiência com Node.js e TypeScript alinhada à stack da vaga',
    'Certificações AWS demonstram domínio dos serviços requeridos',
    'Histórico comprovado de otimização de performance e CI/CD',
  ],
  pontosFracos: [
    'Sem experiência explícita com Kafka ou sistemas de streaming',
    'Pouca exposição a arquiteturas de dados (Data Lake, Athena)',
  ],
  habilidadesAusentes: ['Apache Kafka', 'AWS Athena', 'Terraform (nível avançado)', 'Go'],
  recomendacoes: [
    'Estudar Apache Kafka e padrões de Event Sourcing',
    'Praticar Terraform com módulos avançados',
    'Demonstrar experiência com observabilidade (Datadog, OpenTelemetry)',
  ],
  technologiesPresent: ['Node.js', 'TypeScript', 'React', 'AWS', 'Docker', 'PostgreSQL', 'Redis'],
  technologiesMissing: ['Kafka', 'Go', 'Terraform', 'Athena'],
});

export const MOCK_QUESTIONS = JSON.stringify([
  {
    type: 'TECHNICAL',
    category: 'Node.js & Performance',
    difficulty: 'SENIOR',
    text: 'Como você implementaria um sistema de cache distribuído com Redis para reduzir a carga em um banco de dados DynamoDB com alto volume de leituras? Explique as estratégias de invalidação.',
    suggestedTimeMinutes: 8,
    tags: ['redis', 'cache', 'dynamodb', 'performance'],
  },
  {
    type: 'SYSTEM_DESIGN',
    category: 'Arquitetura de Microserviços',
    difficulty: 'SENIOR',
    text: 'Projete um sistema de processamento de eventos em tempo real para uma plataforma de e-commerce com 100k transações/dia. Como garantiria durabilidade, ordenação e escalabilidade?',
    suggestedTimeMinutes: 12,
    tags: ['system-design', 'event-driven', 'kafka', 'scalability'],
  },
  {
    type: 'TECHNICAL',
    category: 'AWS & Cloud',
    difficulty: 'SENIOR',
    text: 'Explique como você projetaria uma pipeline de dados serverless na AWS usando Lambda, SQS e DynamoDB. Quais são os pontos de atenção em relação a idempotência e tratamento de erros?',
    suggestedTimeMinutes: 10,
    tags: ['aws', 'lambda', 'sqs', 'dynamodb', 'serverless'],
  },
  {
    type: 'TECHNICAL',
    category: 'TypeScript & Boas Práticas',
    difficulty: 'SENIOR',
    text: 'Quais padrões de design você utiliza para tornar APIs REST em Node.js mais resilientes e manuteníveis? Dê exemplos concretos de projetos anteriores.',
    suggestedTimeMinutes: 7,
    tags: ['typescript', 'design-patterns', 'api', 'rest'],
  },
  {
    type: 'BEHAVIORAL',
    category: 'Liderança Técnica',
    difficulty: 'SENIOR',
    text: 'Conte sobre uma situação em que você liderou uma decisão técnica controversa na equipe. Como você conduziu o processo de alinhamento e quais foram os resultados?',
    suggestedTimeMinutes: 6,
    tags: ['leadership', 'communication', 'decision-making'],
  },
]);

export const MOCK_FEEDBACK = JSON.stringify({
  overallScore: 76,
  criteriaScores: {
    technicalAccuracy: 80,
    communicationClarity: 75,
    answerDepth: 78,
    reasoningOrganization: 72,
    demonstratedConfidence: 74,
  },
  summary:
    'Candidato demonstra bom embasamento técnico com Node.js e AWS, citando experiências relevantes. As respostas de system design apresentam soluções viáveis porém poderiam explorar mais trade-offs. As respostas comportamentais são concretas e bem estruturadas.',
  strengths: [
    'Domínio técnico de Node.js, TypeScript e serviços AWS',
    'Capacidade de relacionar teoria com experiências reais',
    'Comunicação clara e objetiva nas respostas comportamentais',
  ],
  improvements: [
    'Aprofundar análise de trade-offs em decisões de arquitetura',
    'Incluir estimativas de custo e impacto em respostas de system design',
    'Detalhar mais as métricas de sucesso das iniciativas',
  ],
  questionFeedbacks: [
    {
      questionId: 'PLACEHOLDER_Q1',
      order: 1,
      score: 80,
      criteriaScores: {
        technicalAccuracy: 85,
        communicationClarity: 78,
        answerDepth: 80,
        reasoningOrganization: 75,
        demonstratedConfidence: 82,
      },
      positivePoints: ['Citou estratégias corretas de cache (TTL, write-through, read-through)', 'Mencionou invalidação por eventos'],
      improvementPoints: ['Poderia discutir cache stampede e como mitigar'],
      modelAnswer: 'Uma implementação robusta usaria write-through cache com TTL configurável por tipo de dado, combinada com pub/sub do Redis para invalidação assíncrona quando há mutação no DynamoDB via DynamoDB Streams.',
    },
    {
      questionId: 'PLACEHOLDER_Q2',
      order: 2,
      score: 74,
      criteriaScores: {
        technicalAccuracy: 75,
        communicationClarity: 72,
        answerDepth: 76,
        reasoningOrganization: 70,
        demonstratedConfidence: 78,
      },
      positivePoints: ['Mencionou uso de filas para desacoplamento', 'Considerou retry com backoff exponencial'],
      improvementPoints: ['Não abordou ordering guarantees e particionamento do Kafka', 'Faltou discussão sobre exactly-once semantics'],
      modelAnswer: 'O design deve incluir Kafka com particionamento por customerId para garantir ordenação por cliente, consumers idempotentes via deduplication key, e circuit breaker para dependências externas.',
    },
    {
      questionId: 'PLACEHOLDER_Q3',
      order: 3,
      score: 82,
      criteriaScores: {
        technicalAccuracy: 88,
        communicationClarity: 80,
        answerDepth: 82,
        reasoningOrganization: 78,
        demonstratedConfidence: 80,
      },
      positivePoints: ['Abordou idempotência com chaves únicas', 'Mencionou DLQ para erros irrecuperáveis'],
      improvementPoints: ['Poderia detalhar monitoramento com CloudWatch métricas customizadas'],
      modelAnswer: 'A pipeline serverless ideal usa SQS com visibility timeout alinhado ao Lambda timeout, FIFO queue para ordering crítico, DLQ após max receives configurado, e Lambda com idempotency token via PowerTools.',
    },
    {
      questionId: 'PLACEHOLDER_Q4',
      order: 4,
      score: 78,
      criteriaScores: {
        technicalAccuracy: 80,
        communicationClarity: 78,
        answerDepth: 76,
        reasoningOrganization: 78,
        demonstratedConfidence: 78,
      },
      positivePoints: ['Citou Clean Architecture e separação de responsabilidades', 'Mencionou testes como parte da manutenibilidade'],
      improvementPoints: ['Poderia dar exemplos mais específicos de padrões utilizados em produção'],
      modelAnswer: 'Padrões fundamentais: Repository para abstração de dados, Strategy para variações de comportamento, Circuit Breaker para resiliência, e Outbox Pattern para consistência eventual entre serviços.',
    },
    {
      questionId: 'PLACEHOLDER_Q5',
      order: 5,
      score: 68,
      criteriaScores: {
        technicalAccuracy: 65,
        communicationClarity: 72,
        answerDepth: 68,
        reasoningOrganization: 70,
        demonstratedConfidence: 65,
      },
      positivePoints: ['Situação concreta e relevante', 'Resultado mensurável citado'],
      improvementPoints: ['Usar método STAR completo (Situação-Tarefa-Ação-Resultado) de forma mais estruturada'],
      modelAnswer: 'Resposta ideal estrutura: contexto do problema com dados, processo de coleta de inputs da equipe, critérios de decisão transparentes, execução com checkpoints, e métricas de validação do resultado.',
    },
  ],
});

export const MOCK_STUDY_PLAN = JSON.stringify({
  durationWeeks: 4,
  weeks: [
    {
      week: 1,
      focus: 'Sistemas Distribuídos e Event Streaming',
      topics: [
        {
          name: 'Apache Kafka Fundamentals',
          description: 'Partições, consumers groups, offset management e garantias de entrega',
          priority: 'HIGH',
          estimatedHours: 8,
          resources: [
            { type: 'DOCUMENTATION', title: 'Kafka Official Docs', url: 'https://kafka.apache.org/documentation/' },
            { type: 'COURSE', title: 'Kafka for Beginners – Udemy', url: 'https://www.udemy.com/course/apache-kafka/' },
          ],
        },
        {
          name: 'Event Sourcing & CQRS',
          description: 'Padrões de event sourcing aplicados a microserviços Node.js',
          priority: 'HIGH',
          estimatedHours: 6,
          resources: [
            { type: 'ARTICLE', title: 'Event Sourcing Pattern – Martin Fowler', url: 'https://martinfowler.com/eaaDev/EventSourcing.html' },
          ],
        },
      ],
    },
    {
      week: 2,
      focus: 'AWS Avançado e Infraestrutura como Código',
      topics: [
        {
          name: 'Terraform Módulos Avançados',
          description: 'Módulos reutilizáveis, state management, workspaces e remote backend',
          priority: 'HIGH',
          estimatedHours: 10,
          resources: [
            { type: 'DOCUMENTATION', title: 'Terraform Best Practices', url: 'https://developer.hashicorp.com/terraform/language' },
            { type: 'COURSE', title: 'Terraform on AWS – freeCodeCamp', url: 'https://www.youtube.com/watch?v=SLB_c_ayRMo' },
          ],
        },
        {
          name: 'AWS Athena e Data Analytics',
          description: 'Queries sobre S3 com Athena, integração com Glue e particionamento',
          priority: 'MEDIUM',
          estimatedHours: 5,
          resources: [
            { type: 'DOCUMENTATION', title: 'AWS Athena User Guide', url: 'https://docs.aws.amazon.com/athena/latest/ug/what-is.html' },
          ],
        },
      ],
    },
    {
      week: 3,
      focus: 'Observabilidade e Performance',
      topics: [
        {
          name: 'OpenTelemetry com Node.js',
          description: 'Traces distribuídos, métricas e logs estruturados com OTEL SDK',
          priority: 'HIGH',
          estimatedHours: 7,
          resources: [
            { type: 'DOCUMENTATION', title: 'OpenTelemetry JS', url: 'https://opentelemetry.io/docs/languages/js/' },
            { type: 'ARTICLE', title: 'Distributed Tracing em Microserviços', url: 'https://opentelemetry.io/docs/concepts/observability-primer/' },
          ],
        },
        {
          name: 'Performance Profiling Node.js',
          description: 'Identificar memory leaks, CPU profiling com Clinic.js e 0x',
          priority: 'MEDIUM',
          estimatedHours: 5,
          resources: [
            { type: 'ARTICLE', title: 'Node.js Profiling Guide', url: 'https://nodejs.org/en/docs/guides/simple-profiling' },
          ],
        },
      ],
    },
    {
      week: 4,
      focus: 'Go Language e Simulações de Entrevista',
      topics: [
        {
          name: 'Go para Desenvolvedores Backend',
          description: 'Fundamentos de Go: goroutines, channels, interfaces e stdlib',
          priority: 'MEDIUM',
          estimatedHours: 8,
          resources: [
            { type: 'DOCUMENTATION', title: 'A Tour of Go', url: 'https://go.dev/tour/' },
            { type: 'BOOK', title: 'The Go Programming Language', url: 'https://www.gopl.io/' },
          ],
        },
        {
          name: 'Prática de System Design',
          description: 'Resolver 5 problemas clássicos de system design com foco em trade-offs',
          priority: 'HIGH',
          estimatedHours: 6,
          resources: [
            { type: 'BOOK', title: 'System Design Interview – Alex Xu', url: 'https://www.amazon.com/System-Design-Interview-insiders-Second/dp/B08CMF2CQF' },
            { type: 'ARTICLE', title: 'High Scalability Blog', url: 'http://highscalability.com/' },
          ],
        },
      ],
    },
  ],
});

const SYSTEM_PROMPT_ROUTES: Array<{ keywords: string[]; response: string }> = [
  { keywords: ['parsear', 'currículo', 'resume', 'ParsedResumeData'], response: MOCK_PARSED_RESUME },
  { keywords: ['compatibilidade', 'matchScore', 'habilidadesAusentes'], response: MOCK_ANALYSIS },
  { keywords: ['entrevistador técnico', 'questões', 'perguntas de entrevista', 'QuestionType'], response: MOCK_QUESTIONS },
  { keywords: ['avaliador especialista', 'avaliar as respostas', 'overallScore', 'QuestionFeedback'], response: MOCK_FEEDBACK },
  { keywords: ['mentor de carreira', 'plano de estudos', 'StudyWeek', 'StudyTopic'], response: MOCK_STUDY_PLAN },
];

export function getMockClaudeResponse(systemPrompt: string): string {
  for (const route of SYSTEM_PROMPT_ROUTES) {
    if (route.keywords.some((kw) => systemPrompt.includes(kw))) {
      return route.response;
    }
  }
  return JSON.stringify({ message: 'Mock response — keyword not matched in system prompt.' });
}
