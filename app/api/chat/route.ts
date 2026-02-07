import { NextRequest } from "next/server";
import type { ChatMessage } from "@/types";
import { createSSEStream } from "@/lib/stream";
import { orchestrate } from "@/lib/orchestrator";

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
