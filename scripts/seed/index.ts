/**
 * Seed script for local development.
 * Populates DynamoDB Local with realistic mock data.
 *
 * Usage:
 *   npm run seed          # seed without reset
 *   npm run seed -- --reset  # delete & recreate table before seeding
 */
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, BatchWriteCommand } from '@aws-sdk/lib-dynamodb';
import { createTable } from './create-table.js';

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME ?? 'InterviewPilot-dev';
const ENDPOINT = process.env.DYNAMODB_ENDPOINT ?? 'http://localhost:8000';

const rawClient = new DynamoDBClient({
  region: 'us-east-1',
  endpoint: ENDPOINT,
  credentials: { accessKeyId: 'fakeKey', secretAccessKey: 'fakeSecret' },
});

const db = DynamoDBDocumentClient.from(rawClient, {
  marshallOptions: { removeUndefinedValues: true },
});

// ─── Fixed IDs ────────────────────────────────────────────────────────────────
const USER_ID = '00000000-0000-0000-0000-000000000001';
const RESUME_ID = '00000000-0000-0000-0000-000000000002';
const JOB1_ID = '00000000-0000-0000-0000-000000000003';
const JOB2_ID = '00000000-0000-0000-0000-000000000004';
const ANALYSIS_ID = '00000000-0000-0000-0000-000000000005';
const SESSION_ID = '00000000-0000-0000-0000-000000000006';
const PLAN_ID = '00000000-0000-0000-0000-000000000007';
const Q_IDS = [
  '00000000-0000-0000-0001-000000000001',
  '00000000-0000-0000-0001-000000000002',
  '00000000-0000-0000-0001-000000000003',
  '00000000-0000-0000-0001-000000000004',
  '00000000-0000-0000-0001-000000000005',
];

const NOW = new Date().toISOString();
const YESTERDAY = new Date(Date.now() - 86_400_000).toISOString();
const TWO_DAYS_AGO = new Date(Date.now() - 2 * 86_400_000).toISOString();

// ─── Helper ───────────────────────────────────────────────────────────────────
async function put(item: Record<string, unknown>) {
  await db.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
}

// ─── Entities ─────────────────────────────────────────────────────────────────
function buildUser() {
  return {
    PK: `USER#${USER_ID}`,
    SK: 'PROFILE',
    entityType: 'USER',
    userId: USER_ID,
    email: 'dev@interviewpilot.local',
    name: 'Dev User',
    cognitoSub: USER_ID,
    preferences: { defaultSeniority: 'SENIOR', language: 'pt-BR' },
    stats: { totalInterviews: 3, averageScore: 74, lastInterviewAt: YESTERDAY },
    createdAt: TWO_DAYS_AGO,
    updatedAt: NOW,
  };
}

function buildResume() {
  return {
    PK: `USER#${USER_ID}`,
    SK: `RESUME#${RESUME_ID}`,
    GSI1PK: `RESUME#${RESUME_ID}`,
    GSI1SK: `USER#${USER_ID}`,
    entityType: 'RESUME',
    resumeId: RESUME_ID,
    userId: USER_ID,
    fileName: 'joao-silva-cv.pdf',
    s3Key: `resumes/${USER_ID}/${RESUME_ID}.pdf`,
    s3Bucket: 'interviewpilot-dev-mock',
    fileSizeBytes: 124_500,
    mimeType: 'application/pdf',
    status: 'PARSED',
    rawText: `João da Silva\njoao.silva@email.com\n\nSENIOR FULL STACK DEVELOPER\n6 anos de experiência com Node.js, React e AWS.`,
    parsedData: {
      name: 'João da Silva',
      email: 'joao.silva@email.com',
      phone: '(11) 98765-4321',
      summary:
        'Desenvolvedor Full Stack com 6 anos de experiência em sistemas web escaláveis. Especialista em Node.js, React e AWS.',
      experiences: [
        {
          company: 'Empresa ABC Tecnologia',
          role: 'Desenvolvedor Senior',
          startDate: '2022-01',
          endDate: null,
          description: 'Migração de monolito para microserviços. Redução de latência em 40%.',
          technologies: ['Node.js', 'TypeScript', 'React', 'AWS Lambda', 'DynamoDB', 'Docker'],
        },
        {
          company: 'Startup XYZ',
          role: 'Desenvolvedor Pleno',
          startDate: '2019-03',
          endDate: '2021-12',
          description: 'Feature de pagamentos com Stripe e Pix. Dashboard analytics com React e D3.js.',
          technologies: ['React', 'Node.js', 'PostgreSQL', 'Redis'],
        },
        {
          company: 'Freelancer',
          role: 'Desenvolvedor Junior',
          startDate: '2018-06',
          endDate: '2019-02',
          description: 'Landing pages e e-commerces.',
          technologies: ['JavaScript', 'PHP', 'MySQL'],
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
        'TypeScript', 'JavaScript', 'Node.js', 'React', 'Next.js',
        'PostgreSQL', 'DynamoDB', 'MongoDB', 'AWS Lambda', 'S3',
        'Docker', 'Git', 'REST APIs', 'GraphQL', 'Redis',
      ],
      certifications: [
        { name: 'AWS Certified Developer – Associate', issuer: 'Amazon Web Services', date: '2023' },
        { name: 'AWS Certified Solutions Architect – Associate', issuer: 'Amazon Web Services', date: '2022' },
      ],
    },
    isActive: true,
    createdAt: TWO_DAYS_AGO,
    updatedAt: TWO_DAYS_AGO,
  };
}

function buildJob1() {
  return {
    PK: `USER#${USER_ID}`,
    SK: `JOB#${JOB1_ID}`,
    GSI1PK: `JOB#${JOB1_ID}`,
    GSI1SK: `USER#${USER_ID}`,
    entityType: 'JOB',
    jobId: JOB1_ID,
    userId: USER_ID,
    title: 'Senior Full Stack Engineer',
    company: 'Fintech Acme Corp',
    description: `Procuramos um desenvolvedor senior para liderar o desenvolvimento da nossa plataforma de pagamentos.

Responsabilidades:
- Arquitetar e implementar novos microsserviços em Node.js
- Colaborar com equipes de produto e design para entregar features de alto impacto
- Participar de code reviews e mentoring de devs pleno e junior
- Garantir alta disponibilidade (99.9%) dos serviços críticos

Requisitos:
- 5+ anos de experiência com Node.js e TypeScript
- Sólido conhecimento de AWS (Lambda, DynamoDB, SQS, S3)
- Experiência com arquitetura de microserviços e event-driven
- Familiaridade com Kafka ou sistemas de streaming
- Inglês intermediário ou avançado`,
    requiredTechnologies: ['Node.js', 'TypeScript', 'AWS', 'React', 'PostgreSQL', 'Kafka', 'Docker'],
    seniority: 'SENIOR',
    location: 'São Paulo, SP (Híbrido)',
    isActive: true,
    createdAt: YESTERDAY,
    updatedAt: YESTERDAY,
  };
}

function buildJob2() {
  return {
    PK: `USER#${USER_ID}`,
    SK: `JOB#${JOB2_ID}`,
    GSI1PK: `JOB#${JOB2_ID}`,
    GSI1SK: `USER#${USER_ID}`,
    entityType: 'JOB',
    jobId: JOB2_ID,
    userId: USER_ID,
    title: 'Backend Engineer (Node.js/AWS)',
    company: 'DataStream Ltda',
    description: `Vaga para engenheiro backend com foco em dados e APIs de alta performance.

Responsabilidades:
- Desenvolver APIs REST e GraphQL com Node.js
- Integrar com serviços de dados (S3, Athena, Glue)
- Garantir performance e observabilidade dos serviços
- Contribuir para a infraestrutura como código (Terraform)

Requisitos:
- 3+ anos Node.js / TypeScript
- AWS (EC2, S3, Lambda, RDS)
- Terraform nível intermediário
- PostgreSQL e MongoDB`,
    requiredTechnologies: ['Node.js', 'TypeScript', 'AWS', 'PostgreSQL', 'Terraform', 'GraphQL'],
    seniority: 'PLENO',
    location: 'Remoto',
    isActive: true,
    createdAt: TWO_DAYS_AGO,
    updatedAt: TWO_DAYS_AGO,
  };
}

function buildAnalysis() {
  return {
    PK: `USER#${USER_ID}`,
    SK: `ANALYSIS#${ANALYSIS_ID}`,
    GSI1PK: `JOB#${JOB1_ID}`,
    GSI1SK: `ANALYSIS#${ANALYSIS_ID}`,
    entityType: 'ANALYSIS',
    analysisId: ANALYSIS_ID,
    userId: USER_ID,
    resumeId: RESUME_ID,
    jobId: JOB1_ID,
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
    createdAt: YESTERDAY,
  };
}

function buildSession() {
  const createdAt = YESTERDAY;
  return {
    PK: `USER#${USER_ID}`,
    SK: `SESSION#${SESSION_ID}`,
    GSI2PK: `USER#${USER_ID}`,
    GSI2SK: `SESSION#${createdAt}#${SESSION_ID}`,
    entityType: 'SESSION',
    sessionId: SESSION_ID,
    userId: USER_ID,
    jobId: JOB1_ID,
    resumeId: RESUME_ID,
    analysisId: ANALYSIS_ID,
    status: 'COMPLETED',
    config: {
      seniority: 'SENIOR',
      questionCount: 5,
      types: ['TECHNICAL', 'SYSTEM_DESIGN', 'BEHAVIORAL'],
      distribution: { TECHNICAL: 3, SYSTEM_DESIGN: 1, BEHAVIORAL: 1 },
      durationMinutes: 45,
    },
    progress: { totalQuestions: 5, answeredQuestions: 5, currentQuestionIndex: 5 },
    overallScore: 76,
    startedAt: new Date(Date.now() - 83_400_000).toISOString(),
    completedAt: new Date(Date.now() - 80_700_000).toISOString(),
    createdAt,
    updatedAt: NOW,
  };
}

function buildQuestions() {
  const questions = [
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
      tags: ['system-design', 'event-driven', 'scalability'],
    },
    {
      type: 'TECHNICAL',
      category: 'AWS & Cloud',
      difficulty: 'SENIOR',
      text: 'Explique como você projetaria uma pipeline de dados serverless na AWS usando Lambda, SQS e DynamoDB. Quais são os pontos de atenção em relação a idempotência e tratamento de erros?',
      suggestedTimeMinutes: 10,
      tags: ['aws', 'lambda', 'sqs', 'dynamodb'],
    },
    {
      type: 'TECHNICAL',
      category: 'TypeScript & Boas Práticas',
      difficulty: 'SENIOR',
      text: 'Quais padrões de design você utiliza para tornar APIs REST em Node.js mais resilientes e manuteníveis? Dê exemplos concretos de projetos anteriores.',
      suggestedTimeMinutes: 7,
      tags: ['typescript', 'design-patterns', 'api'],
    },
    {
      type: 'BEHAVIORAL',
      category: 'Liderança Técnica',
      difficulty: 'SENIOR',
      text: 'Conte sobre uma situação em que você liderou uma decisão técnica controversa na equipe. Como você conduziu o processo de alinhamento e quais foram os resultados?',
      suggestedTimeMinutes: 6,
      tags: ['leadership', 'communication'],
    },
  ];

  return questions.map((q, i) => ({
    PK: `SESSION#${SESSION_ID}`,
    SK: `QUESTION#${String(i + 1).padStart(3, '0')}#${Q_IDS[i]}`,
    entityType: 'QUESTION',
    questionId: Q_IDS[i],
    sessionId: SESSION_ID,
    order: i + 1,
    ...q,
    createdAt: YESTERDAY,
  }));
}

function buildAnswers() {
  const answers = [
    'Usaria Redis como cache-aside com TTL de 60s para leituras frequentes. Para invalidação, combinaria TTL com pub/sub via Redis Streams quando há mutação no DynamoDB através do DynamoDB Streams + Lambda.',
    'Optaria por Kafka com particionamento por customerId para ordering por cliente. Consumers idempotentes usando deduplication key, retry com backoff exponencial e circuit breaker para serviços externos. DLQ para eventos irrecuperáveis.',
    'Pipeline: API Gateway → Lambda (processamento sync) + SQS FIFO (async para operações pesadas). Lambda idempotente via PowerTools idempotency. DLQ configurado após 3 tentativas. CloudWatch para métricas e alarmes.',
    'Uso Repository pattern para abstração de dados, Strategy para variações de comportamento e Circuit Breaker para resiliência. Em projetos anteriores implementei Outbox Pattern para consistência eventual entre microsserviços.',
    'Na migração para microsserviços, havia divergência sobre usar gRPC vs REST. Conduzi um spike técnico com ambas abordagens, apresentei benchmarks para o time e chegamos no consenso de REST com OpenAPI docs. Reduziu o onboarding de novos devs em 30%.',
  ];

  return answers.map((text, i) => ({
    PK: `SESSION#${SESSION_ID}`,
    SK: `ANSWER#${String(i + 1).padStart(3, '0')}#${Q_IDS[i]}`,
    entityType: 'ANSWER',
    answerId: Q_IDS[i],
    questionId: Q_IDS[i],
    sessionId: SESSION_ID,
    order: i + 1,
    text,
    wordCount: text.split(' ').length,
    timeSpentSeconds: 300 + i * 60,
    createdAt: YESTERDAY,
    updatedAt: YESTERDAY,
  }));
}

function buildFeedback() {
  return {
    PK: `SESSION#${SESSION_ID}`,
    SK: 'FEEDBACK',
    entityType: 'FEEDBACK',
    sessionId: SESSION_ID,
    userId: USER_ID,
    overallScore: 76,
    criteriaScores: {
      technicalAccuracy: 80,
      communicationClarity: 75,
      answerDepth: 78,
      reasoningOrganization: 72,
      demonstratedConfidence: 74,
    },
    summary:
      'Candidato demonstra bom embasamento técnico com Node.js e AWS, citando experiências relevantes. As respostas de system design apresentam soluções viáveis porém poderiam explorar mais trade-offs.',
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
    questionFeedbacks: Q_IDS.map((qId, i) => ({
      questionId: qId,
      order: i + 1,
      score: [80, 74, 82, 78, 68][i],
      criteriaScores: {
        technicalAccuracy: [85, 75, 88, 80, 65][i],
        communicationClarity: [78, 72, 80, 78, 72][i],
        answerDepth: [80, 76, 82, 76, 68][i],
        reasoningOrganization: [75, 70, 78, 78, 70][i],
        demonstratedConfidence: [82, 78, 80, 78, 65][i],
      },
      positivePoints: [
        ['Citou estratégias corretas de cache (TTL, write-through)', 'Mencionou invalidação por eventos'],
        ['Mencionou uso de filas para desacoplamento', 'Considerou retry com backoff exponencial'],
        ['Abordou idempotência com chaves únicas', 'Mencionou DLQ para erros irrecuperáveis'],
        ['Citou Clean Architecture', 'Mencionou testes como parte da manutenibilidade'],
        ['Situação concreta e relevante', 'Resultado mensurável citado'],
      ][i],
      improvementPoints: [
        ['Poderia discutir cache stampede e como mitigar'],
        ['Não abordou ordering guarantees', 'Faltou exactly-once semantics'],
        ['Poderia detalhar monitoramento com CloudWatch métricas customizadas'],
        ['Poderia dar exemplos mais específicos de padrões em produção'],
        ['Usar método STAR de forma mais estruturada'],
      ][i],
      modelAnswer: [
        'Write-through cache com TTL configurável por tipo de dado + pub/sub do Redis para invalidação assíncrona via DynamoDB Streams.',
        'Kafka com particionamento por customerId, consumers idempotentes, exactly-once semantics e circuit breaker para dependências externas.',
        'SQS FIFO com visibility timeout alinhado ao Lambda timeout, DLQ após max receives, Lambda com idempotency token via PowerTools.',
        'Repository para abstração de dados, Strategy para variações, Circuit Breaker para resiliência e Outbox Pattern para consistência eventual.',
        'Estruturar com método STAR: Situação-Tarefa-Ação-Resultado, com métricas de validação do resultado.',
      ][i],
    })),
    createdAt: NOW,
  };
}

function buildStudyPlan() {
  return {
    PK: `USER#${USER_ID}`,
    SK: `STUDYPLAN#${PLAN_ID}`,
    entityType: 'STUDYPLAN',
    planId: PLAN_ID,
    userId: USER_ID,
    analysisId: ANALYSIS_ID,
    jobId: JOB1_ID,
    durationWeeks: 4,
    status: 'ACTIVE',
    weeks: [
      {
        week: 1,
        focus: 'Sistemas Distribuídos e Event Streaming',
        topics: [
          {
            id: 'w1t1',
            name: 'Apache Kafka Fundamentals',
            description: 'Partições, consumers groups, offset management e garantias de entrega',
            priority: 'HIGH',
            estimatedHours: 8,
            resources: [
              { type: 'DOCUMENTATION', title: 'Kafka Official Docs', url: 'https://kafka.apache.org/documentation/' },
              { type: 'COURSE', title: 'Kafka for Beginners – Udemy', url: 'https://www.udemy.com/course/apache-kafka/' },
            ],
            completed: true,
          },
          {
            id: 'w1t2',
            name: 'Event Sourcing & CQRS',
            description: 'Padrões de event sourcing aplicados a microserviços Node.js',
            priority: 'HIGH',
            estimatedHours: 6,
            resources: [
              { type: 'ARTICLE', title: 'Event Sourcing Pattern – Martin Fowler', url: 'https://martinfowler.com/eaaDev/EventSourcing.html' },
            ],
            completed: false,
          },
        ],
      },
      {
        week: 2,
        focus: 'AWS Avançado e Infraestrutura como Código',
        topics: [
          {
            id: 'w2t1',
            name: 'Terraform Módulos Avançados',
            description: 'Módulos reutilizáveis, state management, workspaces e remote backend',
            priority: 'HIGH',
            estimatedHours: 10,
            resources: [
              { type: 'DOCUMENTATION', title: 'Terraform Best Practices', url: 'https://developer.hashicorp.com/terraform/language' },
            ],
            completed: false,
          },
          {
            id: 'w2t2',
            name: 'AWS Athena e Data Analytics',
            description: 'Queries sobre S3 com Athena, integração com Glue e particionamento',
            priority: 'MEDIUM',
            estimatedHours: 5,
            resources: [
              { type: 'DOCUMENTATION', title: 'AWS Athena User Guide', url: 'https://docs.aws.amazon.com/athena/latest/ug/what-is.html' },
            ],
            completed: false,
          },
        ],
      },
      {
        week: 3,
        focus: 'Observabilidade e Performance',
        topics: [
          {
            id: 'w3t1',
            name: 'OpenTelemetry com Node.js',
            description: 'Traces distribuídos, métricas e logs estruturados com OTEL SDK',
            priority: 'HIGH',
            estimatedHours: 7,
            resources: [
              { type: 'DOCUMENTATION', title: 'OpenTelemetry JS', url: 'https://opentelemetry.io/docs/languages/js/' },
            ],
            completed: false,
          },
        ],
      },
      {
        week: 4,
        focus: 'Go Language e Simulações de Entrevista',
        topics: [
          {
            id: 'w4t1',
            name: 'Go para Desenvolvedores Backend',
            description: 'Fundamentos de Go: goroutines, channels, interfaces e stdlib',
            priority: 'MEDIUM',
            estimatedHours: 8,
            resources: [
              { type: 'DOCUMENTATION', title: 'A Tour of Go', url: 'https://go.dev/tour/' },
            ],
            completed: false,
          },
          {
            id: 'w4t2',
            name: 'Prática de System Design',
            description: 'Resolver 5 problemas clássicos de system design com foco em trade-offs',
            priority: 'HIGH',
            estimatedHours: 6,
            resources: [
              { type: 'BOOK', title: 'System Design Interview – Alex Xu', url: 'https://www.amazon.com/System-Design-Interview-insiders-Second/dp/B08CMF2CQF' },
            ],
            completed: false,
          },
        ],
      },
    ],
    progress: { totalTopics: 6, completedTopics: 1, percentComplete: 17 },
    createdAt: NOW,
    updatedAt: NOW,
  };
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function seed() {
  const reset = process.argv.includes('--reset');

  console.log('\n🌱 InterviewPilot — Local Seed\n');

  await createTable(reset);

  console.log('\n📝 Inserindo dados...');

  await put(buildUser());
  console.log('  ✓ User (Dev User)');

  await put(buildResume());
  console.log('  ✓ Resume (PARSED)');

  await put(buildJob1());
  console.log('  ✓ Job 1 — Senior Full Stack Engineer @ Fintech Acme Corp');

  await put(buildJob2());
  console.log('  ✓ Job 2 — Backend Engineer @ DataStream Ltda');

  await put(buildAnalysis());
  console.log('  ✓ Analysis (matchScore: 82)');

  await put(buildSession());
  console.log('  ✓ InterviewSession (COMPLETED, score: 76)');

  const questions = buildQuestions();
  const answers = buildAnswers();
  const allQA = [...questions, ...answers];

  for (const chunk of chunks(allQA, 25)) {
    await db.send(
      new BatchWriteCommand({
        RequestItems: {
          [TABLE_NAME]: chunk.map((item) => ({ PutRequest: { Item: item } })),
        },
      }),
    );
  }
  console.log('  ✓ Questions (5) + Answers (5)');

  await put(buildFeedback());
  console.log('  ✓ Feedback');

  await put(buildStudyPlan());
  console.log('  ✓ StudyPlan (ACTIVE, 4 semanas)');

  console.log('\n✅ Seed concluído!\n');
  console.log('🔑 Credentials do usuário de teste:');
  console.log('   Email:  dev@interviewpilot.local');
  console.log('   Senha:  qualquer (MOCK_AUTH=true aceita qualquer senha)');
  console.log('   userId:', USER_ID);
  console.log('\n🚀 Rode "npm run dev" e acesse http://localhost:3000/login\n');
}

function chunks<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) result.push(arr.slice(i, i + size));
  return result;
}

seed().catch((err) => {
  console.error('❌ Erro no seed:', err);
  process.exit(1);
});
