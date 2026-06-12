import { withApiHandler, apiSuccess } from '@/utils/api-handler';

export const GET = withApiHandler('health.check', async () => {
  const services = {
    dynamodb: process.env.DYNAMODB_TABLE_NAME ? 'configured' : 'missing',
    cognito: process.env.COGNITO_USER_POOL_ID ? 'configured' : 'missing',
    s3: process.env.S3_BUCKET_NAME ? 'configured' : 'missing',
    bedrock: process.env.BEDROCK_MODEL_ID ? 'configured' : 'missing',
  };

  const allConfigured = Object.values(services).every((status) => status === 'configured');

  return apiSuccess(
    {
      status: allConfigured ? 'healthy' : 'degraded',
      version: process.env.NEXT_PUBLIC_APP_VERSION ?? '0.1.0',
      environment: process.env.NODE_ENV ?? 'development',
      services,
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
    undefined,
    200,
  );
});
