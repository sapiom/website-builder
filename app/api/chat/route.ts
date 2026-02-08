import { NextRequest } from "next/server";
import type { ChatMessage } from "@/types";
import { createSSEStream } from "@/lib/stream";
import { orchestrate } from "@/lib/orchestrator";
import { validateAgentAndRule } from "@/lib/governance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: { messages?: unknown; sessionId?: unknown; phoneNumber?: unknown };
  try {
    body = await req.json();
  } catch {
    return new Response(
      JSON.stringify({ error: "Invalid JSON body" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const { messages, sessionId, phoneNumber } = body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(
      JSON.stringify({ error: "messages must be a non-empty array" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Basic validation: each message needs role and content
  for (const msg of messages) {
    if (
      typeof msg !== "object" ||
      msg === null ||
      !("role" in msg) ||
      !("content" in msg) ||
      typeof msg.content !== "string"
    ) {
      return new Response(
        JSON.stringify({ error: "Each message must have role and content fields" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  const validatedMessages = messages as ChatMessage[];
  const validatedSessionId = typeof sessionId === "string" ? sessionId : null;
  const validatedPhoneNumber = typeof phoneNumber === "string" ? phoneNumber : null;

  // Gate: verified requests must have a registered agent + spending rule.
  // This prevents session spoofing — only phone numbers that completed
  // verification (which creates the agent) pass this check.
  if (validatedSessionId) {
    // A sessionId without a phoneNumber is invalid — legitimate clients always
    // send both after verification. Reject to prevent unmetered API calls.
    if (!validatedPhoneNumber) {
      return new Response(
        JSON.stringify({ error: "Session requires a phone number. Please clear your session and verify again." }),
        { status: 403, headers: { "Content-Type": "application/json" } }
      );
    }

    try {
      const isRegistered = await validateAgentAndRule(validatedPhoneNumber);
      if (!isRegistered) {
        return new Response(
          JSON.stringify({ error: "Session not recognized. Please clear your session and verify again." }),
          { status: 403, headers: { "Content-Type": "application/json" } }
        );
      }
    } catch (err) {
      console.error("Governance check failed for", validatedPhoneNumber, err);
      return new Response(
        JSON.stringify({ error: "Unable to verify session. Please try again." }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  const { stream, emit, close } = createSSEStream();

  // Run orchestration in background — don't await, let it stream
  orchestrate(validatedMessages, validatedSessionId, emit, validatedPhoneNumber)
    .then(() => close())
    .catch((err) => {
      emit({
        type: "error",
        message: err instanceof Error ? err.message : "Internal server error",
      });
      close();
    });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
