# INFRASTRUCTURE — InterviewPilot

**Arquitetura AWS CDK (TypeScript)**

| Campo | Valor |
|---|---|
| Projeto | InterviewPilot |
| Versão | 1.0.0 |
| IaC | AWS CDK v2 (TypeScript) |
| Região Principal | us-east-1 |
| Data | 11/06/2026 |

---

## 1. Visão Geral

A infraestrutura do InterviewPilot é provisionada via **AWS CDK** com stacks modulares, deployáveis por ambiente (dev, staging, prod). A aplicação Next.js pode ser deployada via **AWS Amplify Hosting** ou **ECS Fargate**, enquanto serviços gerenciados (Cognito, S3, DynamoDB, Bedrock) são provisionados pelo CDK.

### Diagrama de Infraestrutura

```mermaid
flowchart TD
    subgraph client [Cliente]
        Browser["Browser / Mobile"]
    end

    subgraph edge [Edge]
        CF["CloudFront CDN"]
        WAF["AWS WAF"]
    end

    subgraph compute [Compute]
        Amplify["Amplify Hosting / ECS Fargate"]
        NextJS["Next.js 15 App"]
    end

    subgraph auth [Autenticação]
        CognitoPool["Cognito User Pool"]
        CognitoClient["App Client"]
    end

    subgraph storage [Armazenamento]
        S3Resumes["S3 Bucket - Resumes"]
        DDB["DynamoDB - InterviewPilot"]
    end

    subgraph ai [Inteligência Artificial]
        Bedrock["Amazon Bedrock"]
        Claude["Claude Sonnet"]
        Textract["Amazon Textract"]
    end

    subgraph observability [Observabilidade]
        CWLogs["CloudWatch Logs"]
        CWMetrics["CloudWatch Metrics"]
        CWAlarms["CloudWatch Alarms"]
        CWDashboard["CloudWatch Dashboard"]
    end

    subgraph security [Segurança]
        IAM["IAM Roles & Policies"]
        KMS["KMS Keys"]
        Secrets["Secrets Manager"]
    end

    Browser --> WAF --> CF --> Amplify
    Amplify --> NextJS
    NextJS --> CognitoPool
    NextJS --> S3Resumes
    NextJS --> DDB
    NextJS --> Bedrock
    NextJS --> Textract
    NextJS --> CWLogs
    Bedrock --> Claude
    Textract --> S3Resumes
    CWLogs --> CWMetrics --> CWAlarms
    CWMetrics --> CWDashboard
    IAM --> NextJS
    KMS --> S3Resumes
    KMS --> DDB
    Secrets --> NextJS
```

---

## 2. Estrutura CDK

```
infrastructure/
└── cdk/
    ├── bin/
    │   └── app.ts                    # Entry point CDK
    ├── lib/
    │   ├── interview-pilot-stack.ts  # Stack principal (orquestrador)
    │   ├── cognito-stack.ts          # Autenticação
    │   ├── storage-stack.ts          # S3
    │   ├── database-stack.ts         # DynamoDB
    │   ├── iam-stack.ts              # Roles e policies
    │   └── monitoring-stack.ts       # CloudWatch
    ├── config/
    │   ├── dev.ts
    │   ├── staging.ts
    │   └── prod.ts
    ├── cdk.json
    ├── package.json
    └── tsconfig.json
```

---

## 3. Stacks

### 3.1 CognitoStack

**Recursos:**

| Recurso | Configuração |
|---|---|
| User Pool | Email como username, verificação automática |
| App Client | Sem secret (SPA), auth flows: USER_PASSWORD, REFRESH_TOKEN |
| Password Policy | Min 8, upper, lower, digit, symbol |
| MFA | Optional (TOTP) — desabilitado no MVP |
| Account Recovery | Email only |
| Custom Attributes | `name` (String, mutable) |

**Código CDK:**

```typescript
// infrastructure/cdk/lib/cognito-stack.ts
import * as cdk from 'aws-cdk-lib';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import { Construct } from 'constructs';

interface CognitoStackProps extends cdk.StackProps {
  environment: string;
}

export class CognitoStack extends cdk.Stack {
  public readonly userPool: cognito.UserPool;
  public readonly userPoolClient: cognito.UserPoolClient;

  constructor(scope: Construct, id: string, props: CognitoStackProps) {
    super(scope, id, props);

    this.userPool = new cognito.UserPool(this, 'InterviewPilotUserPool', {
      userPoolName: `interviewpilot-${props.environment}-users`,
      selfSignUpEnabled: true,
      signInAliases: { email: true },
      autoVerify: { email: true },
      standardAttributes: {
        email: { required: true, mutable: true },
        fullname: { required: true, mutable: true },
      },
      customAttributes: {
        userId: new cognito.StringAttribute({ mutable: false }),
      },
      passwordPolicy: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: true,
      },
      accountRecovery: cognito.AccountRecovery.EMAIL_ONLY,
      removalPolicy:
        props.environment === 'prod'
          ? cdk.RemovalPolicy.RETAIN
          : cdk.RemovalPolicy.DESTROY,
    });

    this.userPoolClient = this.userPool.addClient('WebClient', {
      userPoolClientName: `interviewpilot-${props.environment}-web`,
      generateSecret: false,
      authFlows: {
        userPassword: true,
        userSrp: true,
      },
      oAuth: {
        flows: { authorizationCodeGrant: true },
        scopes: [
          cognito.OAuthScope.EMAIL,
          cognito.OAuthScope.OPENID,
          cognito.OAuthScope.PROFILE,
        ],
        callbackUrls: this.getCallbackUrls(props.environment),
        logoutUrls: this.getLogoutUrls(props.environment),
      },
      accessTokenValidity: cdk.Duration.hours(1),
      idTokenValidity: cdk.Duration.hours(1),
      refreshTokenValidity: cdk.Duration.days(30),
      preventUserExistenceErrors: true,
    });

    new cdk.CfnOutput(this, 'UserPoolId', {
      value: this.userPool.userPoolId,
      exportName: `${props.environment}-UserPoolId`,
    });

    new cdk.CfnOutput(this, 'UserPoolClientId', {
      value: this.userPoolClient.userPoolClientId,
      exportName: `${props.environment}-UserPoolClientId`,
    });
  }

  private getCallbackUrls(env: string): string[] {
    const urls: Record<string, string[]> = {
      dev: ['http://localhost:3000/api/auth/callback'],
      staging: ['https://staging.interviewpilot.com/api/auth/callback'],
      prod: ['https://app.interviewpilot.com/api/auth/callback'],
    };
    return urls[env] || urls.dev;
  }

  private getLogoutUrls(env: string): string[] {
    const urls: Record<string, string[]> = {
      dev: ['http://localhost:3000'],
      staging: ['https://staging.interviewpilot.com'],
      prod: ['https://app.interviewpilot.com'],
    };
    return urls[env] || urls.dev;
  }
}
```

---

### 3.2 StorageStack

**Recursos:**

| Recurso | Configuração |
|---|---|
| S3 Bucket | Privado, SSE-S3, versioning, block public access |
| Lifecycle | Transition to Glacier after 365 days (prod) |
| CORS | PUT/GET from app domains |
| Bucket Policy | Least privilege via IAM role |

**Código CDK:**

```typescript
// infrastructure/cdk/lib/storage-stack.ts
import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

interface StorageStackProps extends cdk.StackProps {
  environment: string;
}

export class StorageStack extends cdk.Stack {
  public readonly resumesBucket: s3.Bucket;

  constructor(scope: Construct, id: string, props: StorageStackProps) {
    super(scope, id, props);

    this.resumesBucket = new s3.Bucket(this, 'ResumesBucket', {
      bucketName: `interviewpilot-${props.environment}-resumes-${cdk.Aws.ACCOUNT_ID}`,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      versioned: props.environment === 'prod',
      enforceSSL: true,
      cors: [
        {
          allowedMethods: [s3.HttpMethods.PUT, s3.HttpMethods.GET, s3.HttpMethods.HEAD],
          allowedOrigins: this.getAllowedOrigins(props.environment),
          allowedHeaders: ['*'],
          maxAge: 3600,
        },
      ],
      lifecycleRules:
        props.environment === 'prod'
          ? [
              {
                id: 'ArchiveOldResumes',
                transitions: [
                  {
                    storageClass: s3.StorageClass.GLACIER,
                    transitionAfter: cdk.Duration.days(365),
                  },
                ],
              },
            ]
          : [],
      removalPolicy:
        props.environment === 'prod'
          ? cdk.RemovalPolicy.RETAIN
          : cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: props.environment !== 'prod',
    });

    new cdk.CfnOutput(this, 'ResumesBucketName', {
      value: this.resumesBucket.bucketName,
      exportName: `${props.environment}-ResumesBucketName`,
    });
  }

  private getAllowedOrigins(env: string): string[] {
    const origins: Record<string, string[]> = {
      dev: ['http://localhost:3000'],
      staging: ['https://staging.interviewpilot.com'],
      prod: ['https://app.interviewpilot.com'],
    };
    return origins[env] || origins.dev;
  }
}
```

---

### 3.3 DatabaseStack

**Recursos:**

| Recurso | Configuração |
|---|---|
| DynamoDB Table | `InterviewPilot`, PAY_PER_REQUEST |
| GSI1 | Lookup invertido (resumeId, jobId) |
| GSI2 | Queries temporais (sessões) |
| PITR | Enabled (prod), disabled (dev) |
| Stream | NEW_AND_OLD_IMAGES (futuro) |
| TTL | Attribute `ttl` |

**Código CDK:**

```typescript
// infrastructure/cdk/lib/database-stack.ts
import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';

interface DatabaseStackProps extends cdk.StackProps {
  environment: string;
}

export class DatabaseStack extends cdk.Stack {
  public readonly table: dynamodb.Table;

  constructor(scope: Construct, id: string, props: DatabaseStackProps) {
    super(scope, id, props);

    this.table = new dynamodb.Table(this, 'InterviewPilotTable', {
      tableName: `InterviewPilot-${props.environment}`,
      partitionKey: { name: 'PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'SK', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: props.environment === 'prod',
      timeToLiveAttribute: 'ttl',
      stream: dynamodb.StreamViewType.NEW_AND_OLD_IMAGES,
      removalPolicy:
        props.environment === 'prod'
          ? cdk.RemovalPolicy.RETAIN
          : cdk.RemovalPolicy.DESTROY,
    });

    this.table.addGlobalSecondaryIndex({
      indexName: 'GSI1',
      partitionKey: { name: 'GSI1PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'GSI1SK', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    this.table.addGlobalSecondaryIndex({
      indexName: 'GSI2',
      partitionKey: { name: 'GSI2PK', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'GSI2SK', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    new cdk.CfnOutput(this, 'TableName', {
      value: this.table.tableName,
      exportName: `${props.environment}-TableName`,
    });

    new cdk.CfnOutput(this, 'TableArn', {
      value: this.table.tableArn,
      exportName: `${props.environment}-TableArn`,
    });
  }
}
```

---

### 3.4 IAMStack

**Roles:**

| Role | Propósito | Policies |
|---|---|---|
| `AppRole` | Next.js application | DynamoDB CRUD, S3 read/write, Bedrock invoke, Textract, CloudWatch logs |
| `TextractRole` | Textract service | S3 read (resumes bucket) |

**Código CDK:**

```typescript
// infrastructure/cdk/lib/iam-stack.ts
import * as cdk from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';

interface IamStackProps extends cdk.StackProps {
  environment: string;
  table: dynamodb.Table;
  resumesBucket: s3.Bucket;
}

export class IamStack extends cdk.Stack {
  public readonly appRole: iam.Role;

  constructor(scope: Construct, id: string, props: IamStackProps) {
    super(scope, id, props);

    this.appRole = new iam.Role(this, 'AppRole', {
      roleName: `interviewpilot-${props.environment}-app-role`,
      assumedBy: new iam.CompositePrincipal(
        new iam.ServicePrincipal('ecs-tasks.amazonaws.com'),
        new iam.ServicePrincipal('lambda.amazonaws.com'),
      ),
      description: 'Role for InterviewPilot application',
    });

    props.table.grantReadWriteData(this.appRole);

    props.resumesBucket.grantReadWrite(this.appRole);

    this.appRole.addToPolicy(
      new iam.PolicyStatement({
        sid: 'BedrockInvoke',
        effect: iam.Effect.ALLOW,
        actions: ['bedrock:InvokeModel', 'bedrock:InvokeModelWithResponseStream'],
        resources: [
          `arn:aws:bedrock:${cdk.Aws.REGION}::foundation-model/anthropic.claude-*`,
        ],
      }),
    );

    this.appRole.addToPolicy(
      new iam.PolicyStatement({
        sid: 'TextractAccess',
        effect: iam.Effect.ALLOW,
        actions: [
          'textract:DetectDocumentText',
          'textract:AnalyzeDocument',
          'textract:StartDocumentTextDetection',
          'textract:GetDocumentTextDetection',
        ],
        resources: ['*'],
      }),
    );

    this.appRole.addToPolicy(
      new iam.PolicyStatement({
        sid: 'CloudWatchLogs',
        effect: iam.Effect.ALLOW,
        actions: [
          'logs:CreateLogGroup',
          'logs:CreateLogStream',
          'logs:PutLogEvents',
        ],
        resources: [
          `arn:aws:logs:${cdk.Aws.REGION}:${cdk.Aws.ACCOUNT_ID}:log-group:/interviewpilot/*`,
        ],
      }),
    );

    this.appRole.addToPolicy(
      new iam.PolicyStatement({
        sid: 'CloudWatchMetrics',
        effect: iam.Effect.ALLOW,
        actions: ['cloudwatch:PutMetricData'],
        resources: ['*'],
        conditions: {
          StringEquals: {
            'cloudwatch:namespace': 'InterviewPilot',
          },
        },
      }),
    );
  }
}
```

---

### 3.5 MonitoringStack

**Recursos:**

| Recurso | Configuração |
|---|---|
| Log Group | `/interviewpilot/{env}/application`, retenção 30d (prod) |
| Dashboard | API latency, error rate, Bedrock invocations, active users |
| Alarms | Error rate > 1%, P99 latency > 10s, Bedrock throttling |

**Código CDK:**

```typescript
// infrastructure/cdk/lib/monitoring-stack.ts
import * as cdk from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as cloudwatchActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import { Construct } from 'constructs';

interface MonitoringStackProps extends cdk.StackProps {
  environment: string;
  alertEmail?: string;
}

export class MonitoringStack extends cdk.Stack {
  public readonly logGroup: logs.LogGroup;
  public readonly dashboard: cloudwatch.Dashboard;

  constructor(scope: Construct, id: string, props: MonitoringStackProps) {
    super(scope, id, props);

    this.logGroup = new logs.LogGroup(this, 'ApplicationLogGroup', {
      logGroupName: `/interviewpilot/${props.environment}/application`,
      retention:
        props.environment === 'prod'
          ? logs.RetentionDays.ONE_MONTH
          : logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const alarmTopic = props.alertEmail
      ? new sns.Topic(this, 'AlarmTopic', {
          topicName: `interviewpilot-${props.environment}-alarms`,
        })
      : undefined;

    if (alarmTopic && props.alertEmail) {
      new sns.Subscription(this, 'EmailSubscription', {
        topic: alarmTopic,
        protocol: sns.SubscriptionProtocol.EMAIL,
        endpoint: props.alertEmail,
      });
    }

    const errorRateAlarm = new cloudwatch.Alarm(this, 'ErrorRateAlarm', {
      alarmName: `interviewpilot-${props.environment}-error-rate`,
      metric: new cloudwatch.Metric({
        namespace: 'InterviewPilot',
        metricName: 'ErrorCount',
        statistic: 'Sum',
        period: cdk.Duration.minutes(5),
      }),
      threshold: 10,
      evaluationPeriods: 2,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
      treatMissingData: cloudwatch.TreatMissingData.NOT_BREACHING,
    });

    const latencyAlarm = new cloudwatch.Alarm(this, 'LatencyAlarm', {
      alarmName: `interviewpilot-${props.environment}-p99-latency`,
      metric: new cloudwatch.Metric({
        namespace: 'InterviewPilot',
        metricName: 'RequestDuration',
        statistic: 'p99',
        period: cdk.Duration.minutes(5),
      }),
      threshold: 10000,
      evaluationPeriods: 3,
      comparisonOperator: cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
    });

    if (alarmTopic) {
      const snsAction = new cloudwatchActions.SnsAction(alarmTopic);
      errorRateAlarm.addAlarmAction(snsAction);
      latencyAlarm.addAlarmAction(snsAction);
    }

    this.dashboard = new cloudwatch.Dashboard(this, 'Dashboard', {
      dashboardName: `InterviewPilot-${props.environment}`,
    });

    this.dashboard.addWidgets(
      new cloudwatch.GraphWidget({
        title: 'API Request Count',
        left: [
          new cloudwatch.Metric({
            namespace: 'InterviewPilot',
            metricName: 'RequestCount',
            statistic: 'Sum',
          }),
        ],
        width: 12,
      }),
      new cloudwatch.GraphWidget({
        title: 'API Latency (P50/P95/P99)',
        left: [
          new cloudwatch.Metric({
            namespace: 'InterviewPilot',
            metricName: 'RequestDuration',
            statistic: 'p50',
          }),
          new cloudwatch.Metric({
            namespace: 'InterviewPilot',
            metricName: 'RequestDuration',
            statistic: 'p95',
          }),
          new cloudwatch.Metric({
            namespace: 'InterviewPilot',
            metricName: 'RequestDuration',
            statistic: 'p99',
          }),
        ],
        width: 12,
      }),
      new cloudwatch.GraphWidget({
        title: 'Bedrock Invocations',
        left: [
          new cloudwatch.Metric({
            namespace: 'InterviewPilot',
            metricName: 'BedrockInvocationCount',
            statistic: 'Sum',
          }),
        ],
        width: 8,
      }),
      new cloudwatch.GraphWidget({
        title: 'Error Rate',
        left: [
          new cloudwatch.Metric({
            namespace: 'InterviewPilot',
            metricName: 'ErrorCount',
            statistic: 'Sum',
          }),
        ],
        width: 8,
      }),
    );
  }
}
```

---

### 3.6 Stack Principal (Orquestrador)

```typescript
// infrastructure/cdk/bin/app.ts
#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { CognitoStack } from '../lib/cognito-stack';
import { StorageStack } from '../lib/storage-stack';
import { DatabaseStack } from '../lib/database-stack';
import { IamStack } from '../lib/iam-stack';
import { MonitoringStack } from '../lib/monitoring-stack';

const app = new cdk.App();

const environment = app.node.tryGetContext('environment') || 'dev';
const config = {
  dev: { account: process.env.CDK_DEFAULT_ACCOUNT, region: 'us-east-1', alertEmail: undefined },
  staging: { account: process.env.CDK_DEFAULT_ACCOUNT, region: 'us-east-1', alertEmail: 'devops@interviewpilot.com' },
  prod: { account: process.env.CDK_DEFAULT_ACCOUNT, region: 'us-east-1', alertEmail: 'alerts@interviewpilot.com' },
}[environment] || { account: process.env.CDK_DEFAULT_ACCOUNT, region: 'us-east-1' };

const env = { account: config.account, region: config.region };

const cognitoStack = new CognitoStack(app, `InterviewPilot-Cognito-${environment}`, {
  environment,
  env,
  tags: { Project: 'InterviewPilot', Environment: environment },
});

const storageStack = new StorageStack(app, `InterviewPilot-Storage-${environment}`, {
  environment,
  env,
  tags: { Project: 'InterviewPilot', Environment: environment },
});

const databaseStack = new DatabaseStack(app, `InterviewPilot-Database-${environment}`, {
  environment,
  env,
  tags: { Project: 'InterviewPilot', Environment: environment },
});

const iamStack = new IamStack(app, `InterviewPilot-IAM-${environment}`, {
  environment,
  table: databaseStack.table,
  resumesBucket: storageStack.resumesBucket,
  env,
  tags: { Project: 'InterviewPilot', Environment: environment },
});

const monitoringStack = new MonitoringStack(app, `InterviewPilot-Monitoring-${environment}`, {
  environment,
  alertEmail: config.alertEmail,
  env,
  tags: { Project: 'InterviewPilot', Environment: environment },
});

iamStack.addDependency(databaseStack);
iamStack.addDependency(storageStack);
monitoringStack.addDependency(iamStack);

app.synth();
```

---

## 4. Ambientes

| Ambiente | Propósito | Deploy | PITR | Alarms |
|---|---|---|---|---|
| **dev** | Desenvolvimento local | Manual | Off | Off |
| **staging** | QA e testes integrados | CI/CD (merge main) | On | Email |
| **prod** | Produção | CI/CD (tag release) | On | Email + SNS |

### Deploy Commands

```bash
# Instalar dependências CDK
cd infrastructure/cdk && npm install

# Bootstrap (primeira vez)
npx cdk bootstrap aws://ACCOUNT_ID/us-east-1

# Deploy dev
npx cdk deploy --all -c environment=dev

# Deploy staging
npx cdk deploy --all -c environment=staging

# Deploy prod (requer aprovação manual)
npx cdk deploy --all -c environment=prod --require-approval broadening

# Diff antes de deploy
npx cdk diff -c environment=prod

# Destroy dev (cuidado!)
npx cdk destroy --all -c environment=dev
```

---

## 5. Deploy da Aplicação Next.js

### Opção A — AWS Amplify Hosting (Recomendado MVP)

```yaml
# amplify.yml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm ci
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: .next
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
      - .next/cache/**/*
```

**Variáveis de ambiente:** Configuradas no console Amplify (referência `docs/ENV.md`).

### Opção B — ECS Fargate (Produção Escalável)

```mermaid
flowchart LR
    ALB["Application Load Balancer"]
    ECS["ECS Fargate Service"]
    Task["Next.js Container"]
    ECR["ECR Repository"]

    ALB --> ECS --> Task
    ECR --> Task
```

| Componente | Configuração |
|---|---|
| Cluster | `interviewpilot-{env}` |
| Service | 2 tasks (prod), 1 task (dev) |
| Task CPU | 512 (dev), 1024 (prod) |
| Task Memory | 1024 MB (dev), 2048 MB (prod) |
| Auto Scaling | Target tracking CPU 70% |
| Health Check | `GET /api/health` |

---

## 6. Rede e Segurança

### VPC (ECS Fargate)

| Componente | Configuração |
|---|---|
| VPC | 10.0.0.0/16 |
| Public Subnets | 2 AZs (ALB) |
| Private Subnets | 2 AZs (ECS tasks) |
| NAT Gateway | 1 (dev), 2 (prod) |
| Security Groups | ALB → ECS → AWS services |

### WAF Rules

| Rule | Ação |
|---|---|
| Rate limiting | Block > 2000 req/5min per IP |
| AWS Managed Rules (Core) | Block known exploits |
| Geo blocking | Opcional (fase futura) |

### Criptografia

| Recurso | Método |
|---|---|
| S3 | SSE-S3 (AES-256) |
| DynamoDB | AWS managed key |
| In transit | TLS 1.2+ everywhere |
| Secrets | AWS Secrets Manager |

---

## 7. Custos Estimados (MVP — 1.000 MAU)

| Serviço | Estimativa Mensal |
|---|---|
| Cognito | ~$0 (free tier até 50K MAU) |
| DynamoDB (on-demand) | ~$5 |
| S3 (10 GB) | ~$0.25 |
| Bedrock (Claude Sonnet) | ~$150–300 |
| Textract | ~$15 |
| CloudWatch | ~$10 |
| Amplify Hosting | ~$15 |
| **Total estimado** | **~$200–350/mês** |

> Bedrock é o maior custo variável. Implementar cache de análises e rate limiting para controlar.

---

## 8. CI/CD Pipeline

```mermaid
flowchart LR
    Push["Git Push"]
    GH["GitHub Actions"]
    Lint["Lint + Type Check"]
    Test["Unit Tests"]
    CDKSynth["CDK Synth"]
    DeployInfra["Deploy Infra (staging)"]
    DeployApp["Deploy App (staging)"]
    E2E["E2E Tests"]
    ProdGate["Manual Approval"]
    DeployProd["Deploy Prod"]

    Push --> GH --> Lint --> Test --> CDKSynth --> DeployInfra --> DeployApp --> E2E --> ProdGate --> DeployProd
```

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy.yml
name: Deploy InterviewPilot

on:
  push:
    branches: [main]
  release:
    types: [published]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm test

  deploy-staging:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: ${{ secrets.AWS_ROLE_ARN }}
          aws-region: us-east-1
      - run: cd infrastructure/cdk && npm ci && npx cdk deploy --all -c environment=staging --require-approval never

  deploy-prod:
    needs: test
    if: github.event_name == 'release'
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: ${{ secrets.AWS_ROLE_ARN }}
          aws-region: us-east-1
      - run: cd infrastructure/cdk && npm ci && npx cdk deploy --all -c environment=prod --require-approval broadening
```

---

## 9. Disaster Recovery

| Cenário | RTO | RPO | Estratégia |
|---|---|---|---|
| Falha de AZ | 0 | 0 | Multi-AZ nativo (DynamoDB, S3) |
| Corrupção de dados | 1h | 5min | DynamoDB PITR restore |
| Perda de bucket S3 | 30min | 0 | Versioning + cross-region replication (futuro) |
| Região indisponível | 4h | 1h | Failover manual para us-west-2 (futuro) |

---

## 10. Checklist Pré-Deploy

- [ ] Conta AWS com Bedrock habilitado na região us-east-1
- [ ] CDK bootstrap executado
- [ ] Variáveis de ambiente configuradas (Amplify/ECS)
- [ ] Domínio e certificado SSL provisionados
- [ ] Cognito callback URLs configuradas
- [ ] S3 CORS origins corretos
- [ ] IAM roles com least privilege
- [ ] CloudWatch alarms com email de alerta
- [ ] Health check endpoint respondendo
- [ ] Rate limiting configurado
- [ ] Backup PITR habilitado (prod)

---

## Histórico de Revisões

| Versão | Data | Autor | Alterações |
|---|---|---|---|
| 1.0.0 | 11/06/2026 | Equipe | Versão inicial da infraestrutura |
