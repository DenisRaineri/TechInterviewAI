import {
  TextractClient,
  StartDocumentTextDetectionCommand,
  GetDocumentTextDetectionCommand,
  type Block,
} from '@aws-sdk/client-textract';
import { getS3Config, getTextractConfig } from '@/lib/aws-config';
import { MOCK_RESUME_RAW_TEXT } from '@/lib/mock/responses';

let textractClient: TextractClient | null = null;

function getClient(): TextractClient {
  if (textractClient) return textractClient;

  const config = getTextractConfig();
  textractClient = new TextractClient({
    region: config.region,
    ...(config.credentials ? { credentials: config.credentials } : {}),
  });

  return textractClient;
}

function extractTextFromBlocks(blocks: Block[] = []): string {
  return blocks
    .filter((block) => block.BlockType === 'LINE' && block.Text)
    .map((block) => block.Text!)
    .join('\n');
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function extractTextFromPdf(_s3Key: string): Promise<string> {
  if (process.env.MOCK_SERVICES === 'true') {
    await new Promise((r) => setTimeout(r, 200));
    return MOCK_RESUME_RAW_TEXT;
  }

  const s3Config = getS3Config();
  const textractConfig = getTextractConfig();
  const client = getClient();

  const startResponse = await client.send(
    new StartDocumentTextDetectionCommand({
      DocumentLocation: {
        S3Object: {
          Bucket: s3Config.bucket,
          Name: _s3Key,
        },
      },
    }),
  );

  const jobId = startResponse.JobId;
  if (!jobId) {
    throw new Error('Textract não retornou JobId');
  }

  const deadline = Date.now() + textractConfig.timeoutMs;
  let nextToken: string | undefined;

  while (Date.now() < deadline) {
    const response = await client.send(
      new GetDocumentTextDetectionCommand({
        JobId: jobId,
        NextToken: nextToken,
      }),
    );

    if (response.JobStatus === 'FAILED') {
      throw new Error(response.StatusMessage ?? 'Textract falhou ao processar o PDF');
    }

    if (response.JobStatus === 'SUCCEEDED') {
      let allBlocks = response.Blocks ?? [];
      nextToken = response.NextToken;

      while (nextToken) {
        const page = await client.send(
          new GetDocumentTextDetectionCommand({
            JobId: jobId,
            NextToken: nextToken,
          }),
        );
        allBlocks = allBlocks.concat(page.Blocks ?? []);
        nextToken = page.NextToken;
      }

      const text = extractTextFromBlocks(allBlocks).trim();
      if (!text) {
        throw new Error('Não foi possível extrair texto do PDF');
      }

      return text;
    }

    await sleep(1500);
  }

  throw new Error('Timeout ao extrair texto do PDF com Textract');
}
