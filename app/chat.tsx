"use client";

import { useState } from "react";
import { useChat, fetchServerSentEvents } from "@tanstack/ai-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, Bot, User, Loader } from "lucide-react";
import { clientTools } from "@tanstack/ai-client";

import Markdown from "react-markdown";
import "./markdown.css";
import { getItemDef, listItemsDef, removeItemDef, setItemDef } from "./tools";

export function Chat() {
  const [input, setInput] = useState("");

  const getItemTool = getItemDef.client((key) =>
    localStorage.getItem(String(key))
  );

  const setItemTool = setItemDef.client((args) => {
    const { key, value } = args as { key: string; value: string };
    localStorage.setItem(String(key), String(value));
  });

  const removeItemTool = removeItemDef.client((args) => {
    const { key } = args as { key: string };
    localStorage.removeItem(String(key));
    return { saved: true };
  });

  const listItemsTool = listItemsDef.client(() => Object.keys(localStorage));

  const tools = clientTools(
    getItemTool,
    setItemTool,
    removeItemTool,
    listItemsTool
  );

  const { messages, sendMessage, isLoading } = useChat({
    connection: fetchServerSentEvents("/api/chat"),
    tools,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      sendMessage(input);
      setInput("");
    }
  };

  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      <header className="p-4 border-b bg-card">
        <h1 className="text-2xl font-bold">Bento Chat</h1>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        <div className="grid gap-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex items-start gap-4 ${
                message.role === "assistant" ? "" : "justify-end"
              }`}
            >
              {message.role === "assistant" && (
                <Avatar>
                  <AvatarFallback>
                    <Bot />
                  </AvatarFallback>
                </Avatar>
              )}
              <Card
                className={`max-w-lg ${
                  message.role === "assistant"
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground"
                }`}
              >
                <CardContent className="p-4">
                  {message.parts.map((part, idx) => {
                    switch (part.type) {
                      case "thinking":
                        return (
                          <div
                            key={idx}
                            className="text-sm text-muted-foreground italic mb-2"
                          >
                            <Bot className="inline-block mr-2 animate-spin" />
                            Thinking... {part.content}
                          </div>
                        );
                      case "text":
                        return (
                          <div className="markdown" key={idx}>
                            <Markdown>{part.content}</Markdown>
                          </div>
                        );
                      case "tool-call":
                        return (
                          <div
                            key={idx}
                            className="bg-gray-200 dark:bg-gray-800 p-2 rounded-md"
                          >
                            <p className="font-bold">Tool Call: {part.name}</p>
                            <pre className="text-xs">
                              <code>
                                {JSON.stringify(part.arguments, null, 2)}
                              </code>
                            </pre>
                          </div>
                        );
                      case "tool-result":
                        return (
                          <div
                            key={idx}
                            className="bg-gray-200 dark:bg-gray-800 p-2 rounded-md"
                          >
                            <p className="font-bold">
                              Tool Result: {part.state}
                            </p>
                            <pre className="text-xs">
                              <code>{part.content}</code>
                            </pre>
                            {part.error && (
                              <pre className="text-xs text-red-500">
                                <code>{part.error}</code>
                              </pre>
                            )}
                          </div>
                        );
                      default:
                        return null;
                    }
                  })}
                </CardContent>
              </Card>
              {message.role === "user" && (
                <Avatar>
                  <AvatarFallback>
                    <User />
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex items-center justify-center">
              <Loader className="animate-spin" />
            </div>
          )}
        </div>
      </main>

      <footer className="p-4 border-t bg-card">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button type="submit" disabled={!input.trim() || isLoading}>
            <Send className="mr-2 h-4 w-4" />
            Send
          </Button>
        </form>
      </footer>
    </div>
  );
}
