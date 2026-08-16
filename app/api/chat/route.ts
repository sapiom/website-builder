import { NextRequest } from "next/server";
import type { ChatMessage } from "@/types";
import { createSSEStream } from "@/lib/stream";
import { orchestrate } from "@/lib/orchestrator";
import { validateAgentAndRule } from "@/lib/governance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  // SECURITY FIX: Enforce request body size limits to prevent memory exhaustion
  const contentLength = req.headers.get("content-length");
  if (contentLength && parseInt(contentLength, 10) > 50000) {
    return new Response(
      JSON.stringify({ error: "Payload too large" }),
      { status: 413, headers: { "Content-Type": "application/json" } }
    );
  }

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

  // SECURITY FIX: Unauthenticated access bypass prevented.
  // We strictly require both a sessionId and a phoneNumber for ANY orchestration.
  // The previous implementation used `if (validatedSessionId)`, which allowed callers
  // to bypass governance simply by omitting the sessionId in the request payload.
  if (!validatedSessionId || !validatedPhoneNumber) {
    return new Response(
      JSON.stringify({ error: "Unauthorized: A valid verified session and phone number are strictly required." }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    // Gate: verified requests must have a registered agent + spending rule.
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

  const { stream, emit, close } = createSSEStream();

  // Run orchestration in background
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