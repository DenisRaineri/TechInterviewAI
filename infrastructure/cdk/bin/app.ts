#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { CognitoStack } from '../lib/cognito-stack';
import { StorageStack } from '../lib/storage-stack';
import { DatabaseStack } from '../lib/database-stack';
import { MonitoringStack } from '../lib/monitoring-stack';

const app = new cdk.App();
const environment = app.node.tryGetContext('environment') || 'dev';
const alertEmail = app.node.tryGetContext('alertEmail') as string | undefined;
const appUrl = app.node.tryGetContext('appUrl') as string | undefined;

const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION ?? 'us-east-1',
};

const tags = { Project: 'InterviewPilot', Environment: environment };

new CognitoStack(app, `InterviewPilot-Cognito-${environment}`, { environment, env, tags });
new StorageStack(app, `InterviewPilot-Storage-${environment}`, { environment, appUrl, env, tags });
new DatabaseStack(app, `InterviewPilot-Database-${environment}`, { environment, env, tags });
new MonitoringStack(app, `InterviewPilot-Monitoring-${environment}`, {
  environment,
  alertEmail,
  env,
  tags,
});

app.synth();
