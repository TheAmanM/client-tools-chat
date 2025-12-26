import { convertToModelMessages, streamText } from "ai";
import { google } from "@ai-sdk/google";
import {
  getItem,
  listItems,
  removeItem,
  setItem,
  askForPermission,
} from "@/app/tools";

const system = `
You are an assistant that can read and write to the user's localStorage using the provided tools. Always ask for permission before removing any item from localStorage. Whenever you list items, make sure to list it in bullet points.
`;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    system,
    model: google("gemini-2.5-flash"),
    messages: await convertToModelMessages(messages),
    tools: {
      getItem,
      setItem,
      removeItem,
      listItems,
      askForPermission,
    },
  });

  return result.toUIMessageStreamResponse();
}
