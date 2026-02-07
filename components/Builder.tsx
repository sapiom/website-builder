"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { ChatMessage, StreamEvent, VerificationState, StoredSession } from "@/types";
import { getSession, setSession } from "@/lib/storage";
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
  const [verificationState, setVerificationState] =
    useState<VerificationState | null>(null);
  const [session, setSessionState] = useState<StoredSession | null>(null);

  // Use ref to always have latest messages in the async SSE handler
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  // Ref for sessionId so the SSE handler always has the latest
  const sessionRef = useRef<string | null>(null);
  sessionRef.current = session?.sessionId ?? null;

  // Ref to track phone number during verification flow
  const pendingPhoneRef = useRef<string | null>(null);

  // Restore session from localStorage on mount
  useEffect(() => {
    const stored = getSession();
    if (stored) {
      setSessionState(stored);
    }
  }, []);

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
          sessionId: sessionRef.current,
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

              // Handle verification flow state transitions
              if (
                event.tool === "verify_phone" &&
                event.status === "needs_input"
              ) {
                // The orchestrator paused after sending the code.
                // Extract phone number from the message if possible.
                const phoneMatch = event.message?.match(
                  /(\+\d[\d\s-]{7,})/
                );
                const phone = phoneMatch?.[1] ?? pendingPhoneRef.current ?? "";
                setVerificationState({ step: "code", phoneNumber: phone });
              } else if (
                event.tool === "check_verification" &&
                event.status === "error"
              ) {
                // Verification failed — reset to code step for retry
                setVerificationState((prev) => {
                  if (prev && prev.step === "code") return { ...prev };
                  return prev;
                });
              }
              break;

            case "tool_result": {
              // Check for check_verification success to persist session
              const result = event.result as
                | { sessionId?: string; verified?: boolean }
                | null;
              if (
                event.tool === "check_verification" &&
                result?.sessionId
              ) {
                const newSession: StoredSession = {
                  phoneNumber:
                    verificationState?.step === "code"
                      ? verificationState.phoneNumber
                      : "",
                  sessionId: result.sessionId,
                  createdAt: Date.now(),
                };
                setSession(newSession);
                setSessionState(newSession);
                setVerificationState({
                  step: "verified",
                  sessionId: result.sessionId,
                });
              }
              break;
            }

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
  }, [verificationState]);

  const handleVerificationInput = useCallback(
    (input: string) => {
      if (verificationState?.step === "phone") {
        // User submitted a phone number — store it and send as message
        pendingPhoneRef.current = input;
        handleSendMessage(
          `My phone number is ${input}, please send a verification code.`
        );
      } else if (verificationState?.step === "code") {
        // User submitted a verification code — send as message
        handleSendMessage(
          `My verification code is ${input}`
        );
      }
    },
    [verificationState, handleSendMessage]
  );

  return (
    <div className="flex h-screen flex-col">
      <Header session={session} />
      <div className="flex flex-1 overflow-hidden">
        <div className="flex w-1/2 flex-col border-r border-gray-200">
          <ChatPanel
            messages={messages}
            toolStatuses={toolStatuses}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            verificationState={verificationState}
            onVerificationInput={handleVerificationInput}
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
