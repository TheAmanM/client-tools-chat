import { tool } from "ai";
import { z } from "zod";

export const getItem = tool({
  title: "getItem",
  description: "Get an item from localStorage",
  inputSchema: z.object({
    key: z.string(),
  }),
  outputSchema: z.string().nullable(),
});

export const getItemExecute = ({ key }: { key: string }) => {
  if (typeof window !== "undefined") {
    return localStorage.getItem(key);
  }
};

export const setItem = tool({
  title: "setItem",
  description: "Set an item in localStorage",
  inputSchema: z.object({
    key: z.string(),
    value: z.string(),
  }),
  outputSchema: z.void(),
});

export const setItemExecute = ({
  key,
  value,
}: {
  key: string;
  value: string;
}) => {
  if (typeof window !== "undefined") {
    localStorage.setItem(key, value);
  }
};

export const removeItem = tool({
  title: "removeItem",
  description: "Remove an item from localStorage",
  inputSchema: z.object({
    key: z.string(),
  }),
  outputSchema: z.object({
    success: z.boolean(),
  }),
});

export const removeItemExecute = ({ key }: { key: string }) => {
  if (typeof window !== "undefined") {
    console.log(`Removing item with key: ${JSON.stringify(key)}`);
    localStorage.removeItem(key);

    return { success: true };
  }

  return { success: false };
};

export const listItems = tool({
  title: "listItems",
  description: "List all keys in localStorage",
  inputSchema: z.object({}),
  outputSchema: z.array(z.string()),
});

export const listItemsExecute = () => {
  if (typeof window !== "undefined") {
    return Object.keys(localStorage);
  }
};

export const askForPermission = tool({
  title: "askForPermission",
  description: "Ask the user for confirmation.",
  inputSchema: z.object({
    message: z.string().describe("The message to ask for confirmation."),
  }),
  outputSchema: z.boolean(),
});
