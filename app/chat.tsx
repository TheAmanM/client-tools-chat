"use client";

import { useChat } from "@ai-sdk/react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, Bot, User, Loader } from "lucide-react";
import Markdown from "react-markdown";
import "./markdown.css";
import { useState, useEffect, useRef } from "react";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
} from "ai";
import {
  getItemExecute,
  listItemsExecute,
  removeItemExecute,
  setItemExecute,
} from "./tools";

export function Chat() {
  const { messages, sendMessage, status, addToolOutput } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
    }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    async onToolCall({ toolCall }) {
      if (toolCall.dynamic) {
        return;
      }

      console.log(JSON.stringify(toolCall, null, 2));

      switch (toolCall.toolName) {
        case "getItem": {
          addToolOutput({
            tool: "getItem",
            toolCallId: toolCall.toolCallId,
            output: getItemExecute({ key: String(toolCall.input) }),
          });
          break;
        }
        case "setItem": {
          const { key, value } = toolCall.input as {
            key: string;
            value: string;
          };
          addToolOutput({
            tool: "setItem",
            toolCallId: toolCall.toolCallId,
            output: setItemExecute({ key, value }),
          });
          break;
        }
        case "removeItem": {
          addToolOutput({
            tool: "removeItem",
            toolCallId: toolCall.toolCallId,
            output: removeItemExecute({
              key: String((toolCall.input as { key: string }).key),
            }),
          });
          break;
        }
        case "listItems": {
          addToolOutput({
            tool: "listItems",
            toolCallId: toolCall.toolCallId,
            output: listItemsExecute(),
          });
          break;
        }
      }
    },
  });

  const [input, setInput] = useState("");
  const isLoading = status !== "ready";

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      sendMessage({ text: input });
      setInput("");
    }
  };

  return (
    <div className="flex flex-col h-full bg-background text-foreground">
      <header className="p-4 border-b bg-card">
        <h1 className="text-2xl font-bold">LocalChat</h1>
      </header>

      <main className="flex-1 overflow-y-auto p-4">
        <div className="grid gap-4 max-w-5xl mx-auto">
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
                className={`max-w-xs md:max-w-md lg:max-w-xl ${
                  message.role === "assistant"
                    ? "bg-secondary text-secondary-foreground"
                    : "bg-primary text-primary-foreground"
                }`}
              >
                <CardContent className="p-4 flex flex-col gap-4">
                  {message.parts.map((part, index) => {
                    switch (part.type) {
                      case "text":
                        return (
                          <div
                            key={index}
                            className={`markdown ${
                              message.role === "assistant"
                                ? "text-secondary-foreground"
                                : "text-primary-foreground"
                            }`}
                          >
                            <Markdown>{part.text}</Markdown>
                          </div>
                        );
                      case "tool-getItem":
                      case "tool-setItem":
                      case "tool-removeItem":
                      case "tool-listItems": {
                        const callId = part.toolCallId;
                        return (
                          <div
                            key={callId}
                            className="bg-popover/40 text-popover-foreground p-4 rounded-lg flex flex-col gap-2"
                          >
                            <p className="font-bold">Tool Name:</p>
                            <pre className="text-xs mb-4">
                              <code>{part.title}</code>
                            </pre>
                            <p className="font-bold">Tool Parameters:</p>
                            <pre className="text-xs mb-4">
                              <code>{JSON.stringify(part.input, null, 2)}</code>
                            </pre>
                            {part.state === "output-available" && (
                              <>
                                <p className="font-bold mt-2">Tool Result:</p>
                                <pre className="text-xs">
                                  <code>
                                    {JSON.stringify(part.output, null, 2)}
                                  </code>
                                </pre>
                              </>
                            )}
                            {part.state === "output-error" && (
                              <>
                                <p className="font-bold mt-2">Tool Error:</p>
                                <pre className="text-xs text-red-500">
                                  <code>{part.errorText}</code>
                                </pre>
                              </>
                            )}
                          </div>
                        );
                      }
                      case "tool-askForPermission": {
                        const callId = part.toolCallId;
                        switch (part.state) {
                          case "input-streaming":
                            return (
                              <div key={callId}>
                                Loading confirmation request...
                              </div>
                            );
                          case "input-available":
                            return (
                              <div key={callId}>
                                {(part.input as { message: string }).message}

                                <div className="flex gap-2 mt-2 *:w-xs">
                                  <Button
                                    onClick={() =>
                                      addToolOutput({
                                        tool: "askForConfirmation",
                                        toolCallId: callId,
                                        output: "YES",
                                      })
                                    }
                                  >
                                    Yes
                                  </Button>
                                  <Button
                                    onClick={() =>
                                      addToolOutput({
                                        tool: "askForConfirmation",
                                        toolCallId: callId,
                                        output: "NO",
                                      })
                                    }
                                  >
                                    No
                                  </Button>
                                </div>
                              </div>
                            );
                          case "output-available":
                            return (
                              <div key={callId} className="mb-2">
                                <p className="mb-2">
                                  {(part.input as { message: string }).message}
                                </p>
                                {/* Permission granted:{" "} */}
                                {String(part.output) === "YES" ? (
                                  <span className="bg-green-500 px-2 py-1 rounded-full text-white text-sm">
                                    Granted
                                  </span>
                                ) : (
                                  <span className="bg-red-500 px-2 py-1 rounded-full text-white text-sm">
                                    Denied
                                  </span>
                                )}
                              </div>
                            );
                          case "output-error":
                            return (
                              <div key={callId}>Error: {part.errorText}</div>
                            );
                        }
                        break;
                      }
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
          <div ref={messagesEndRef} />
        </div>
      </main>

      <footer className="p-4 border-t bg-card">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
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
