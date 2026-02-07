"use client";

import { useEffect, useRef } from "react";
import type { ChatMessage, StreamEvent } from "@/types";
import ToolStatus from "./ToolStatus";

interface MessageListProps {
  messages: ChatMessage[];
  toolStatuses: Map<string, StreamEvent & { type: "tool_status" }>;
}

export default function MessageList({ messages, toolStatuses }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, toolStatuses]);

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-gray-400">
        Describe a website and I&apos;ll build it for you.
      </div>
    );
  }

  // Find the index after the last user message — tool statuses render there
  let toolInsertIndex = -1;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === "user") {
      toolInsertIndex = i + 1;
      break;
    }
  }

  const toolStatusEntries = Array.from(toolStatuses.entries());

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((msg, i) => (
        <div key={i}>
          <div
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 text-sm whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-900"
              }`}
            >
              {msg.content}
            </div>
          </div>
          {i === toolInsertIndex - 1 && toolStatusEntries.length > 0 && (
            <div className="flex flex-col gap-1 py-2">
              {toolStatusEntries.map(([key, ts]) => (
                <ToolStatus
                  key={key}
                  tool={ts.tool}
                  status={ts.status}
                  message={ts.message}
                />
              ))}
            </div>
          )}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
