// import {
//   getItemDef,
//   listItemsDef,
//   removeItemDef,
//   setItemDef,
// } from "@/app/tools";
import { chat, toServerSentEventsStream } from "@tanstack/ai";
import { createOllamaChat } from "@tanstack/ai-ollama";
import { createGeminiChat } from "@tanstack/ai-gemini";

const adapter = createGeminiChat("gemini-2.5-pro", process.env.GEMINI_API_KEY!);

export async function POST(request: Request) {
  const { messages, conversationId } = await request.json();

  try {
    // Create a streaming chat response
    const stream = chat({
      adapter,
      messages,
      conversationId,
      // tools: [getItemDef, removeItemDef, setItemDef, listItemsDef],
    });

    // Convert stream to HTTP response
    const readableStream = toServerSentEventsStream(stream);

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "An error occurred",
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
