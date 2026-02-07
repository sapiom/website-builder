"use client";

import type { ChatPanelProps } from "@/types";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";
import VerificationInput from "./VerificationInput";

function ErrorBanner({ message, code, onRetry }: { message: string; code?: string; onRetry: () => void }) {
  if (code === "spending_limit") {
    return (
      <div className="mx-4 my-2 flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        <span className="flex-1">{message}</span>
        <a
          href="https://dashboard.sapiom.ai"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-md bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 transition-colors"
        >
          View Dashboard
        </a>
      </div>
    );
  }
  return (
    <div className="mx-4 my-2 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <span className="flex-1">{message}</span>
      <button
        onClick={onRetry}
        className="shrink-0 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 transition-colors"
      >
        Try again
      </button>
    </div>
  );
}

export default function ChatPanel({
  messages,
  toolStatuses,
  onSendMessage,
  isLoading,
  verificationState,
  onVerificationInput,
  error,
  onRetry,
}: ChatPanelProps) {
  const showVerification =
    verificationState != null && verificationState.step !== "verified";

  return (
    <div className="flex h-full flex-col">
      <MessageList messages={messages} toolStatuses={toolStatuses} />
      {error && <ErrorBanner message={error.message} code={error.code} onRetry={onRetry} />}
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
