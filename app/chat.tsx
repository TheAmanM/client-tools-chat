"use client";

import { useState } from "react";
import { useChat, fetchServerSentEvents } from "@tanstack/ai-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, Bot, User } from "lucide-react";

export function Chat() {
  const [input, setInput] = useState("");

  const { messages, sendMessage, isLoading } = useChat({
    connection: fetchServerSentEvents("/api/chat"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      sendMessage({ content: input });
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
                    if (part.type === "thinking") {
                      return (
                        <div
                          key={idx}
                          className="text-sm text-muted-foreground italic mb-2"
                        >
                          <Bot className="inline-block mr-2 animate-spin" />
                          Thinking...
                        </div>
                      );
                    }
                    if (part.type === "text") {
                      return <div key={idx}>{part.content}</div>;
                    }
                    return null;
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
          <Button
            type="submit"
            disabled={!input.trim() || isLoading}
          >
            <Send className="mr-2 h-4 w-4" />
            Send
          </Button>
        </form>
      </footer>
    </div>
  );
}
