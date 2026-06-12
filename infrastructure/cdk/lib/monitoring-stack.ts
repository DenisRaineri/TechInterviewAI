import * as cdk from 'aws-cdk-lib';
import * as cloudwatch from 'aws-cdk-lib/aws-cloudwatch';
import * as cloudwatchActions from 'aws-cdk-lib/aws-cloudwatch-actions';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as snsSubscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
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
      alarmTopic.addSubscription(
        new snsSubscriptions.EmailSubscription(props.alertEmail),
      );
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
        title: 'Error Count',
        left: [
          new cloudwatch.Metric({
            namespace: 'InterviewPilot',
            metricName: 'ErrorCount',
            statistic: 'Sum',
          }),
        ],
        width: 12,
      }),
    );

    new cdk.CfnOutput(this, 'LogGroupName', { value: this.logGroup.logGroupName });
    new cdk.CfnOutput(this, 'DashboardName', { value: this.dashboard.dashboardName });
  }
}
