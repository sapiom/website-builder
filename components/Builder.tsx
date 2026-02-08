"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import type { ChatMessage, StreamEvent, VerificationState, StoredSession, StoredSite } from "@/types";
import { getSession, setSession, getSites, addSite, removeSite } from "@/lib/storage";
import { generateZip, downloadBlob } from "@/lib/export";
import Header from "./Header";
import Footer from "./Footer";
import ChatPanel from "./ChatPanel";
import PreviewPanel from "./PreviewPanel";
import SiteHistory from "./SiteHistory";
import AboutPanel from "./AboutPanel";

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
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const [sites, setSites] = useState<StoredSite[]>([]);
  const [aboutOpen, setAboutOpen] = useState(false);

  // Use ref to always have latest messages in the async SSE handler
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  // Ref for sessionId so the SSE handler always has the latest
  const sessionRef = useRef<string | null>(null);
  sessionRef.current = session?.sessionId ?? null;

  // Ref to track phone number during verification flow
  const pendingPhoneRef = useRef<string | null>(null);

  // Ref to track verification request ID across SSE events
  const verificationRequestIdRef = useRef<string | null>(null);

  // Auto-retry tracking
  const retryCountRef = useRef(0);
  const lastUserMessageRef = useRef<string | null>(null);

  // Restore session and site history from localStorage on mount
  useEffect(() => {
    const stored = getSession();
    if (stored) {
      setSessionState(stored);
      setVerificationState({ step: "verified", sessionId: stored.sessionId });
    }
    setSites(getSites());
  }, []);

  const handleSendMessage = useCallback(async (content: string, isRetry = false) => {
    setError(null);
    if (!isRetry) {
      retryCountRef.current = 0;
      lastUserMessageRef.current = content;
    }

    const userMessage: ChatMessage = { role: "user", content };
    // On retry, don't re-add the user message — it's already in the list
    const updatedMessages = isRetry
      ? messagesRef.current
      : [...messagesRef.current, userMessage];

    setMessages(updatedMessages);
    setIsLoading(true);
    setToolStatuses(new Map());

    // Add a placeholder assistant message for streaming into
    const assistantMessage: ChatMessage = { role: "assistant", content: "" };
    setMessages([...updatedMessages, assistantMessage]);

    try {
      // Filter out assistant messages with empty content — these are
      // leftover placeholders from needs_input pauses that OpenRouter rejects.
      const cleanedMessages = updatedMessages.filter(
        (m) => !(m.role === "assistant" && m.content === "")
      );

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: cleanedMessages,
          sessionId: sessionRef.current,
          phoneNumber: session?.phoneNumber || pendingPhoneRef.current || undefined,
        }),
      });

      if (!response.ok || !response.body) {
        const errorMessage = !response.ok
          ? await response.text().then(
              (t) => { try { return JSON.parse(t).error || t; } catch { return t || "Something went wrong"; } },
              () => "Something went wrong"
            )
          : "No response body";
        // Remove empty assistant placeholder
        setMessages((prev) => prev.filter((m, i) => !(i === prev.length - 1 && m.role === "assistant" && m.content === "")));
        throw new Error(errorMessage);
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
              retryCountRef.current = 0;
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

            case "website_ready": {
              retryCountRef.current = 0;
              setCurrentHtml(event.html);
              setCurrentCss(event.css);
              setCurrentImages(event.images);

              // Auto-save to localStorage
              const lastUserMsg = [...updatedMessages].reverse().find((m) => m.role === "user");
              const site: StoredSite = {
                id: crypto.randomUUID(),
                prompt: lastUserMsg?.content ?? "Untitled site",
                html: event.html,
                css: event.css,
                images: event.images,
                createdAt: Date.now(),
              };
              addSite(site);
              setSites(getSites());

              // Replace the raw HTML in the assistant message with a short note
              setMessages((prev) => {
                const next = [...prev];
                const last = next[next.length - 1];
                if (last.role === "assistant") {
                  const stripped = last.content.replace(/<!DOCTYPE html[\s\S]*<\/html>/i, "").trim();
                  next[next.length - 1] = {
                    ...last,
                    content: stripped || "Your website is ready! Check the preview panel.",
                  };
                }
                return next;
              });
              break;
            }

            case "tool_status":
              setToolStatuses((prev) => {
                const next = new Map(prev);
                const key = (event as { callId?: string }).callId ?? event.tool;
                next.set(key, event);
                return next;
              });

              // Handle verification flow state transitions
              if (
                event.tool === "request_phone_number" &&
                event.status === "needs_input"
              ) {
                setVerificationState({ step: "phone" });
              } else if (
                event.tool === "verify_phone" &&
                event.status === "needs_input"
              ) {
                // The orchestrator paused after sending the code.
                // Extract phone number from the message if possible.
                const phoneMatch = event.message?.match(
                  /(\+\d[\d\s-]{7,})/
                );
                const phone = phoneMatch?.[1] ?? pendingPhoneRef.current ?? "";
                setVerificationState({
                  step: "code",
                  phoneNumber: phone,
                  verificationRequestId: verificationRequestIdRef.current ?? "",
                });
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
              // Capture verification_request_id from verify_phone
              if (event.tool === "verify_phone") {
                const vrResult = event.result as { verification_request_id?: string } | null;
                if (vrResult?.verification_request_id) {
                  verificationRequestIdRef.current = vrResult.verification_request_id;
                }
              }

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

            case "error": {
              // Remove empty assistant placeholder
              setMessages((prev) => prev.filter((m, i) => !(i === prev.length - 1 && m.role === "assistant" && m.content === "")));
              const errWithCode = new Error(event.message);
              (errWithCode as Error & { code?: string }).code = event.code;
              throw errWithCode;
            }
          }
        }
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      const errorCode = (err as Error & { code?: string })?.code;
      // Remove empty assistant placeholder if still present
      setMessages((prev) => prev.filter((m, i) => !(i === prev.length - 1 && m.role === "assistant" && m.content === "")));

      // Don't auto-retry spending limit or rate limit — these aren't transient
      const isNonRetryable = errorCode === "spending_limit" || errorCode === "rate_limit";

      if (!isNonRetryable && retryCountRef.current < 2 && lastUserMessageRef.current) {
        // Auto-retry: increment count, wait, and re-send
        retryCountRef.current++;
        setIsLoading(false);
        await new Promise((r) => setTimeout(r, 1000 + retryCountRef.current * 500));
        handleSendMessage(lastUserMessageRef.current, true);
        return;
      }
      // Retries exhausted or non-retryable — show error banner
      setError({ message: errorMsg, code: errorCode });
      setIsLoading(false);
      return;
    }
    setIsLoading(false);
  }, [verificationState]);

  const handleRetry = useCallback(() => {
    if (lastUserMessageRef.current) {
      retryCountRef.current = 0;
      setError(null);
      handleSendMessage(lastUserMessageRef.current, true);
    }
  }, [handleSendMessage]);

  const handleVerificationInput = useCallback(
    (input: string) => {
      if (verificationState?.step === "phone") {
        // User submitted a phone number — store it and send as message
        pendingPhoneRef.current = input;
        handleSendMessage(
          `My phone number is ${input}, please send a verification code.`
        );
      } else if (verificationState?.step === "code") {
        // User submitted a verification code — send as message with request ID
        handleSendMessage(
          `My verification code is ${input}. The verification request ID is ${verificationState.verificationRequestId}.`
        );
      }
    },
    [verificationState, handleSendMessage]
  );

  const handleExport = useCallback(async () => {
    if (!currentHtml) return;
    const blob = await generateZip(currentHtml, currentCss, currentImages);
    downloadBlob(blob, "website.zip");
  }, [currentHtml, currentCss, currentImages]);

  const handleLoadSite = useCallback((site: StoredSite) => {
    setCurrentHtml(site.html);
    setCurrentCss(site.css);
    setCurrentImages(site.images);
  }, []);

  const handleDeleteSite = useCallback((id: string) => {
    removeSite(id);
    setSites(getSites());
  }, []);

  return (
    <div className="flex h-screen flex-col">
      <Header session={session} onAboutClick={() => setAboutOpen(true)} />
      <AboutPanel open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <div className="flex flex-1 overflow-hidden">
        <div className="flex w-1/2 flex-col border-r border-gray-200">
          <ChatPanel
            messages={messages}
            toolStatuses={toolStatuses}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            verificationState={verificationState}
            onVerificationInput={handleVerificationInput}
            error={error}
            onRetry={handleRetry}
          />
        </div>
        <div className="flex w-1/2 flex-col">
          <PreviewPanel
            html={currentHtml}
            css={currentCss}
            images={currentImages}
            onExport={handleExport}
          />
          {sites.length > 0 && (
            <SiteHistory
              sites={sites}
              onLoad={handleLoadSite}
              onDelete={handleDeleteSite}
            />
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
