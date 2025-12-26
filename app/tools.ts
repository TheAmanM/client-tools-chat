import { toolDefinition } from "@tanstack/ai";
import { z } from "zod";

export const getItemDef = toolDefinition({
  name: "getItem",
  description: "Get an item from localStorage",
  inputSchema: z.object({
    key: z.string(),
  }),
  outputSchema: z.string().nullable(),
});

export const getItemTool = getItemDef.client((key) =>
  localStorage.getItem(String(key))
);

export const setItemDef = toolDefinition({
  name: "setItem",
  description: "Set an item in localStorage",
  inputSchema: z.object({
    key: z.string(),
    value: z.string(),
  }),
  outputSchema: z.void(),
});

export const setItemTool = setItemDef.client((args) => {
  const { key, value } = args as { key: string; value: string };
  localStorage.setItem(String(key), String(value));
});

export const removeItemDef = toolDefinition({
  name: "removeItem",
  description: "Remove an item from localStorage",
  inputSchema: z.object({
    key: z.string(),
  }),
  outputSchema: z.object({ saved: z.boolean() }),
});

export const removeItemTool = removeItemDef.client((args) => {
  const { key } = args as { key: string };
  localStorage.removeItem(String(key));
  return { saved: true };
});

export const listItemsDef = toolDefinition({
  name: "listItems",
  description: "List all keys in localStorage",
  inputSchema: z.void(),
  outputSchema: z.array(z.string()),
});

export const listItemsTool = listItemsDef.client(() =>
  Object.keys(localStorage)
);
