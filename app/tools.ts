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

export const setItemDef = toolDefinition({
  name: "setItem",
  description: "Set an item in localStorage",
  inputSchema: z.object({
    key: z.string(),
    value: z.string(),
  }),
  outputSchema: z.void(),
});

export const removeItemDef = toolDefinition({
  name: "removeItem",
  description: "Remove an item from localStorage",
  inputSchema: z.object({
    key: z.string(),
  }),
  outputSchema: z.object({ saved: z.boolean() }),
});

export const listItemsDef = toolDefinition({
  name: "listItems",
  description: "List all keys in localStorage",
  inputSchema: z.void(),
  outputSchema: z.array(z.string()),
});
