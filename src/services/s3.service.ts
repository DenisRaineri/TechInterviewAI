import { S3Client, PutObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { buildResumeS3Key, getS3Config } from '@/lib/aws-config';

const MOCK_UPLOAD_ENDPOINT = '/api/dev/mock-upload';

let s3Client: S3Client | null = null;

function getClient(): S3Client {
  if (s3Client) return s3Client;

  const config = getS3Config();
  s3Client = new S3Client({
    region: config.region,
    ...(config.credentials ? { credentials: config.credentials } : {}),
  });

  return s3Client;
}

export async function generateUploadPresignedUrl(input: {
  userId: string;
  resumeId: string;
  contentType: string;
}): Promise<{ uploadUrl: string; s3Key: string; expiresAt: string }> {
  const s3Key = buildResumeS3Key(input.userId, input.resumeId);

  if (process.env.MOCK_SERVICES === 'true') {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const uploadUrl = `${appUrl}${MOCK_UPLOAD_ENDPOINT}?key=${encodeURIComponent(s3Key)}`;
    const expiresAt = new Date(Date.now() + 900_000).toISOString();
    return { uploadUrl, s3Key, expiresAt };
  }

  const config = getS3Config();

  const command = new PutObjectCommand({
    Bucket: config.bucket,
    Key: s3Key,
    ContentType: input.contentType,
  });

  const uploadUrl = await getSignedUrl(getClient(), command, {
    expiresIn: config.presignedUrlExpiry,
  });

  const expiresAt = new Date(Date.now() + config.presignedUrlExpiry * 1000).toISOString();

  return { uploadUrl, s3Key, expiresAt };
}

export async function verifyObjectExists(_s3Key: string): Promise<boolean> {
  if (process.env.MOCK_SERVICES === 'true') return true;

  const config = getS3Config();

  try {
    await getClient().send(
      new HeadObjectCommand({
        Bucket: config.bucket,
        Key: _s3Key,
      }),
    );
    return true;
  } catch {
    return false;
  }
}

export async function deleteObject(s3Key: string): Promise<void> {
  if (process.env.MOCK_SERVICES === 'true') return;

  const config = getS3Config();

  await getClient().send(
    new DeleteObjectCommand({
      Bucket: config.bucket,
      Key: s3Key,
    }),
  );
}

export function getBucketName(): string {
  return getS3Config().bucket;
}
