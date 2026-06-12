import * as cdk from 'aws-cdk-lib';
import * as s3 from 'aws-cdk-lib/aws-s3';
import { Construct } from 'constructs';

interface StorageStackProps extends cdk.StackProps {
  environment: string;
  appUrl?: string;
}

export class StorageStack extends cdk.Stack {
  public readonly resumesBucket: s3.Bucket;

  constructor(scope: Construct, id: string, props: StorageStackProps) {
    super(scope, id, props);

    const corsOrigins = props.appUrl
      ? [props.appUrl]
      : props.environment === 'prod'
        ? ['https://app.interviewpilot.com']
        : props.environment === 'staging'
          ? ['https://staging.interviewpilot.com']
          : ['http://localhost:3000'];

    this.resumesBucket = new s3.Bucket(this, 'ResumesBucket', {
      bucketName: `interviewpilot-${props.environment}-resumes-${cdk.Aws.ACCOUNT_ID}`,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      versioned: props.environment === 'prod',
      enforceSSL: true,
      cors: [
        {
          allowedMethods: [s3.HttpMethods.PUT, s3.HttpMethods.GET, s3.HttpMethods.HEAD],
          allowedOrigins: corsOrigins,
          allowedHeaders: ['*'],
          maxAge: 3600,
        },
      ],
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
}
