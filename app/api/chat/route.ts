import { NextRequest } from "next/server";
import type { ChatMessage } from "@/types";
import { createSSEStream } from "@/lib/stream";
import { orchestrate } from "@/lib/orchestrator";
import { validateAgentAndRule } from "@/lib/governance";
import { validateSessionBinding } from "@/lib/session-store";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Payload caps: the request body is forwarded to a paid LLM, so unbounded
// message history would let callers burn tokens (real money) per request.
const MAX_MESSAGES = 100;
const MAX_MESSAGE_CHARS = 8000;

// Rate limits per client IP. Unauthenticated requests are throttled hard
// because they can trigger paid LLM calls and paid SMS sends.
const AUTH_LIMIT = 30;
const UNAUTH_LIMIT = 5;
const RATE_WINDOW_MS = 60 * 1000;

/** Mask a phone number for logs — never write full PII to log output. */
function maskPhone(phone: string): string {
  return phone.length > 4 ? `***${phone.slice(-4)}` : "***";
}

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

  // Rate limit before any downstream paid work. Authenticated requests get a
  // higher budget; key unauthenticated traffic by IP only.
  const ip = clientIp(req);
  const isAuthenticated = typeof sessionId === "string" && sessionId.length > 0;
  const allowed = isAuthenticated
    ? rateLimit(`auth:${sessionId}:${ip}`, AUTH_LIMIT, RATE_WINDOW_MS)
    : rateLimit(`anon:${ip}`, UNAUTH_LIMIT, RATE_WINDOW_MS);
  if (!allowed) {
    return new Response(
      JSON.stringify({ error: "Too many requests. Please wait a moment and try again." }),
      { status: 429, headers: { "Content-Type": "application/json" } }
    );
  }

  if (!Array.isArray(messages) || messages.length === 0) {
    return new Response(
      JSON.stringify({ error: "messages must be a non-empty array" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  if (messages.length > MAX_MESSAGES) {
    return new Response(
      JSON.stringify({ error: `Too many messages (max ${MAX_MESSAGES})` }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  // Basic validation: each message needs a valid role and bounded content
  for (const msg of messages) {
    if (
      typeof msg !== "object" ||
      msg === null ||
      !("role" in msg) ||
      !("content" in msg) ||
      (msg.role !== "user" && msg.role !== "assistant") ||
      typeof msg.content !== "string"
    ) {
      return new Response(
        JSON.stringify({ error: "Each message must have a valid role and content" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }
    if (msg.content.length > MAX_MESSAGE_CHARS) {
      return new Response(
        JSON.stringify({ error: `Message content too long (max ${MAX_MESSAGE_CHARS} characters)` }),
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

    // Critical: the sessionId must be one this server actually issued for
    // this exact phone number. Without this binding check, anyone who knows
    // a registered phone number could attach it to an arbitrary sessionId
    // and spend against that user's agent.
    if (!validateSessionBinding(validatedSessionId, validatedPhoneNumber)) {
      return new Response(
        JSON.stringify({ error: "Session not recognized. Please clear your session and verify again." }),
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
      // Log masked PII only — full phone numbers must not reach log output.
      console.error("Governance check failed for", maskPhone(validatedPhoneNumber), err);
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
