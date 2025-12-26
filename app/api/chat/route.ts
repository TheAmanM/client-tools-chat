import {
  getItemDef,
  listItemsDef,
  removeItemDef,
  setItemDef,
} from "@/app/tools";
import { chat, toServerSentEventsStream } from "@tanstack/ai";
import { geminiText } from "@tanstack/ai-gemini";

export async function POST(request: Request) {
  const { messages, conversationId } = await request.json();

  try {
    // Create a streaming chat response
    const abortController = new AbortController();
    const stream = chat({
      agentLoopStrategy: (state) => {
        return state.iterationCount < 5;
      },
      adapter: geminiText("gemini-2.5-pro"),
      messages,
      conversationId,
      tools: [getItemDef, removeItemDef, setItemDef, listItemsDef],
      abortController,
    });

    // Convert stream to HTTP response
    const readableStream = toServerSentEventsStream(stream, abortController);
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
