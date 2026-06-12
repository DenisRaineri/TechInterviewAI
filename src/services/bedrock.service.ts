import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { getBedrockConfig } from '@/lib/aws-config';
import { getMockClaudeResponse } from '@/lib/mock/responses';

let bedrockClient: BedrockRuntimeClient | null = null;

function getClient(): BedrockRuntimeClient {
  if (bedrockClient) return bedrockClient;

  const config = getBedrockConfig();
  bedrockClient = new BedrockRuntimeClient({
    region: config.region,
    ...(config.credentials ? { credentials: config.credentials } : {}),
  });

  return bedrockClient;
}

export async function invokeClaude(input: {
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  temperature?: number;
}): Promise<string> {
  if (process.env.MOCK_SERVICES === 'true') {
    await new Promise((r) => setTimeout(r, 300));
    return getMockClaudeResponse(input.systemPrompt);
  }

  const config = getBedrockConfig();

  const command = new InvokeModelCommand({
    modelId: config.modelId,
    contentType: 'application/json',
    accept: 'application/json',
    body: JSON.stringify({
      anthropic_version: 'bedrock-2023-05-31',
      max_tokens: input.maxTokens ?? config.maxTokens,
      temperature: input.temperature ?? config.temperature,
      system: input.systemPrompt,
      messages: [{ role: 'user', content: input.userPrompt }],
    }),
  });

  const response = await getClient().send(command);
  const body = JSON.parse(new TextDecoder().decode(response.body));

  if (!body.content?.[0]?.text) {
    throw new Error('Resposta inválida do Bedrock');
  }

  return body.content[0].text as string;
}
