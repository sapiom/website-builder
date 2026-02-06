"use client";

import type { ChatPanelProps } from "@/types";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import ToolStatus from "./ToolStatus";

export default function ChatPanel({
  messages,
  toolStatuses,
  onSendMessage,
  isLoading,
}: ChatPanelProps) {
  return (
    <div className="flex h-full flex-col">
      <MessageList messages={messages} />
      {toolStatuses.size > 0 && (
        <div className="flex flex-col gap-1 border-t border-gray-100 px-4 py-2">
          {Array.from(toolStatuses.values()).map((ts) => (
            <ToolStatus
              key={ts.tool}
              tool={ts.tool}
              status={ts.status}
              message={ts.message}
            />
          ))}
        </div>
      )}
      <ChatInput onSend={onSendMessage} isLoading={isLoading} />
    </div>
  );
}
