"use client";

import type { ChatPanelProps } from "@/types";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";

export default function ChatPanel({
  messages,
  toolStatuses,
  onSendMessage,
  isLoading,
}: ChatPanelProps) {
  return (
    <div className="flex h-full flex-col">
      <MessageList messages={messages} toolStatuses={toolStatuses} />
      <ChatInput onSend={onSendMessage} isLoading={isLoading} />
    </div>
  );
}
