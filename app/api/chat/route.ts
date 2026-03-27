import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';

export async function POST(req: Request) {
  try {
    const { messages, workspaceContext } = await req.json();

    // Gọi streamText và trả về thẳng DataStreamResponse
    const result = streamText({
      model: openai('gpt-4o'),
      messages,
      // workspaceContext có thể được truyền vào system prompt ở đây nếu cần
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error('[Chat API Error]:', error);
    return new Response(JSON.stringify({ error: "Internal Server Error" }), { 
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}