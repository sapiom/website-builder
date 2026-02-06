"use client";

import { useState, useCallback, useRef } from "react";
import type { ChatMessage, StreamEvent } from "@/types";
import Header from "./Header";
import ChatPanel from "./ChatPanel";
import PreviewPanel from "./PreviewPanel";

type ToolStatusEntry = StreamEvent & { type: "tool_status" };

export default function Builder() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentHtml, setCurrentHtml] = useState<string | null>(null);
  const [currentCss, setCurrentCss] = useState<string | null>(null);
  const [currentImages, setCurrentImages] = useState<
    Array<{ filename: string; url: string }>
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toolStatuses, setToolStatuses] = useState<
    Map<string, ToolStatusEntry>
  >(new Map());

  // Use ref to always have latest messages in the async SSE handler
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  const handleSendMessage = useCallback(async (content: string) => {
    const userMessage: ChatMessage = { role: "user", content };
    const updatedMessages = [...messagesRef.current, userMessage];

    setMessages(updatedMessages);
    setIsLoading(true);
    setToolStatuses(new Map());

    // Add a placeholder assistant message for streaming into
    const assistantMessage: ChatMessage = { role: "assistant", content: "" };
    setMessages([...updatedMessages, assistantMessage]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          sessionId: null,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorMessage = "Something went wrong";
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.error || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = {
            role: "assistant",
            content: `Error: ${errorMessage}`,
          };
          return next;
        });
        setIsLoading(false);
        return;
      }

      if (!response.body) {
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = {
            role: "assistant",
            content: "Error: No response body",
          };
          return next;
        });
        setIsLoading(false);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        // Keep the last potentially incomplete line in the buffer
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6);
          if (!jsonStr) continue;

          let event: StreamEvent;
          try {
            event = JSON.parse(jsonStr);
          } catch {
            continue;
          }

          switch (event.type) {
            case "message_delta":
              setMessages((prev) => {
                const next = [...prev];
                const last = next[next.length - 1];
                if (last.role === "assistant") {
                  next[next.length - 1] = {
                    ...last,
                    content: last.content + event.content,
                  };
                }
                return next;
              });
              break;

            case "message_complete":
              setMessages((prev) => {
                const next = [...prev];
                const last = next[next.length - 1];
                if (last.role === "assistant") {
                  next[next.length - 1] = {
                    ...last,
                    content: event.content,
                  };
                }
                return next;
              });
              break;

            case "website_ready":
              setCurrentHtml(event.html);
              setCurrentCss(event.css);
              setCurrentImages(event.images);
              break;

            case "tool_status":
              setToolStatuses((prev) => {
                const next = new Map(prev);
                next.set(event.tool, event);
                return next;
              });
              break;

            case "error":
              setMessages((prev) => {
                const next = [...prev];
                const last = next[next.length - 1];
                if (last.role === "assistant" && last.content === "") {
                  next[next.length - 1] = {
                    ...last,
                    content: `Error: ${event.message}`,
                  };
                } else {
                  next.push({
                    role: "assistant",
                    content: `Error: ${event.message}`,
                  });
                }
                return next;
              });
              break;
          }
        }
      }
    } catch (err) {
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        if (last?.role === "assistant" && last.content === "") {
          next[next.length - 1] = {
            ...last,
            content: `Error: ${err instanceof Error ? err.message : "Network error"}`,
          };
        } else {
          next.push({
            role: "assistant",
            content: `Error: ${err instanceof Error ? err.message : "Network error"}`,
          });
        }
        return next;
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <div className="flex w-1/2 flex-col border-r border-gray-200">
          <ChatPanel
            messages={messages}
            toolStatuses={toolStatuses}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            verificationState={null}
            onVerificationInput={() => {}}
          />
        </div>
        <div className="flex w-1/2 flex-col">
          <PreviewPanel
            html={currentHtml}
            css={currentCss}
            images={currentImages}
            onExport={() => {}}
          />
        </div>
      </div>
    </div>
  );
}
