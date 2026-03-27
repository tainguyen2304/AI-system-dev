import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';
import { z } from 'zod';
interface StreamResponseProvider {
  toDataStreamResponse: () => Response;
}

export async function POST(req: Request) {
  try {
    const { messages, workspaceContext } = await req.json();


    const tools = {
      updateFile: {
        description: 'Update the content of a specific file in the workspace',
        inputSchema: z.object({
          path: z.string(),
          content: z.string(),
        }),
      },
    };

    const result = await streamText({
      model: openai('gpt-4o'),
      system: `You are a Senior FE Architect. 
      Active File: ${workspaceContext.currentFilePath}
      Project: ${workspaceContext.projectStructure}`,
      messages,
      tools
    });

    return (result as unknown as StreamResponseProvider).toDataStreamResponse();

  } catch (error) {
    console.error('[Chat API Error]:', error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}