"use client";

import type { ChatPanelProps } from "@/types";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import VerificationInput from "./VerificationInput";

export default function ChatPanel({
  messages,
  toolStatuses,
  onSendMessage,
  isLoading,
  verificationState,
  onVerificationInput,
}: ChatPanelProps) {
  const showVerification =
    verificationState != null && verificationState.step !== "verified";

  return (
    <div className="flex h-full flex-col">
      <MessageList messages={messages} toolStatuses={toolStatuses} />
      {showVerification && (
        <div className="border-t border-gray-200 px-4 py-3">
          <VerificationInput
            state={verificationState}
            onSubmit={onVerificationInput}
          />
        </div>
      )}
      <ChatInput onSend={onSendMessage} isLoading={isLoading} />
    </div>
  );
}
