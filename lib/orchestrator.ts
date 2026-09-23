import type { ChatMessage, StreamEvent, ToolCall, ToolResultMessage } from "@/types";
import { sapiomFetch } from "./sapiom";
import { TOOL_DEFINITIONS, TOOL_EXECUTORS } from "./tools";

const MODEL = "anthropic/claude-sonnet-4.5";
const MAX_ITERATIONS = 10;

/**
 * Map raw error status/message into a user-friendly string and error code.
 */
function friendlyError(status: number | null, rawMessage: string): { message: string; code?: string } {
  if (status !== null) {
    if (status === 429) return { message: "Too many requests. Please wait a moment and try again.", code: "rate_limit" };
    if (status === 402 || status === 403) return { message: "Session spending limit reached. View your usage in the Sapiom dashboard.", code: "spending_limit" };
    if (status >= 500) return { message: "The AI service is temporarily unavailable. Please try again.", code: "service_unavailable" };
  }
  const lower = rawMessage.toLowerCase();
  if (lower.includes("fetch") || lower.includes("network") || lower.includes("econnrefused") || lower.includes("enotfound")) {
    return { message: "Could not reach the server. Check your connection and try again.", code: "network_error" };
  }
  return { message: "Something went wrong. Please try again." };
}

const VERIFICATION_TOOLS = new Set(["request_phone_number", "verify_phone", "check_verification"]);

const SYSTEM_PROMPT_BASE = `You are an expert web developer that builds beautiful, modern single-page websites.
You have access to tools that help you build better websites:
- search_web: Search the web for information, design inspiration, or real content to include
- generate_image: Generate custom images (hero images, logos, backgrounds) for the website

When a user asks you to build a website:
1. Use search_web ONE TIME with a single, well-crafted query to find relevant information about the topic. Do NOT search multiple times — one search is enough.
2. Use generate_image to create a hero image and any other visuals that would enhance the site. Generate 1-3 images as appropriate (e.g., hero image, background, logo). Use descriptive prompts that match the website theme.
3. Use the search results and generated image URLs to create an accurate, visually rich website
4. Generate a complete, self-contained HTML page with inline CSS

Follow these rules for the HTML output:
1. Output a COMPLETE HTML document starting with <!DOCTYPE html> and including <html>, <head>, and <body> tags.
2. Put ALL styles in a single <style> tag inside <head>. Do not use external stylesheets.
3. Use modern CSS (flexbox, grid, custom properties, gradients, animations).
4. Make the design responsive using media queries.
5. Use a clean, professional color palette appropriate for the business/topic.
6. Include semantic HTML elements (header, nav, main, section, footer).
7. Add placeholder content that feels realistic (not lorem ipsum). Use search results to inform real content.
8. IMPORTANT: Use the image URLs returned by generate_image directly in <img> tags. Do not use placeholder image URLs.
9. Do NOT use any external JavaScript libraries or CDN links.
10. The page must be fully self-contained and render correctly when opened as a standalone HTML file.

When generating the website, output ONLY the HTML code. Do not wrap it in markdown code fences. Do not include explanatory text before or after the HTML.`;

const VERIFICATION_INSTRUCTIONS = `
You also have verification tools:
- request_phone_number: Show a phone number input form to the user — call this first to collect their number
- verify_phone: Send a verification code to establish a session before building
- check_verification: Verify the code the user enters (requires the verification_request_id from verify_phone)

Before building a website, verify the user's phone number. Follow this flow:
1. Call request_phone_number to prompt for their number
2. Once the user provides a phone number, call verify_phone to send a code
3. Once the user provides a verification code AND a verification_request_id, call check_verification

IMPORTANT: Read the user's messages carefully to determine which step you are on:
- If the user's message contains a verification CODE and a verification_request_id, you are on step 3 — call check_verification. Do NOT call verify_phone again.
- If the user's message contains a phone number but no code, you are on step 2 — call verify_phone.
- If there is no phone number yet, you are on step 1 — call request_phone_number.
Never call verify_phone when the user has already provided a verification code.`;

/**
 * Extract HTML content from the LLM response.
 * Returns the HTML string if found, null otherwise.
 */
function extractHTML(content: string): string | null {
  // Try to find a complete HTML document
  const docMatch = content.match(
    /<!DOCTYPE html[\s\S]*<\/html>/i
  );
  if (docMatch) return docMatch[0];

  // Fallback: look for <html>...</html> without doctype
  const htmlMatch = content.match(/<html[\s\S]*<\/html>/i);
  if (htmlMatch) return htmlMatch[0];

  return null;
}

/**
 * Extract CSS from a <style> tag within an HTML document.
 */
function extractCSS(html: string): string {
  const styleMatch = html.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
  return styleMatch ? styleMatch[1].trim() : "";
}

/**
 * Accumulator for streaming tool call chunks.
 * OpenAI-compatible streaming sends tool calls as incremental deltas.
 */
interface ToolCallAccumulator {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

/** Result of parsing either a streaming or non-streaming OpenAI response */
interface ParsedResponse {
  content: string;
  finishReason: string | null;
  toolCalls: ToolCall[];
}

/**
 * Parse a non-streaming OpenAI chat completion response.
 */
function parseNonStreamingResponse(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any,
  emitEvent: (event: StreamEvent) => void
): ParsedResponse {
  const choice = data.choices?.[0];
  const content = choice?.message?.content || "";
  const finishReason = choice?.finish_reason || null;
  const rawToolCalls = choice?.message?.tool_calls || [];

  // Emit content as a single delta + complete
  if (content) {
    emitEvent({ type: "message_delta", content });
  }

  const toolCalls: ToolCall[] = rawToolCalls.map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (tc: any) => ({
      id: tc.id,
      type: "function" as const,
      function: {
        name: tc.function.name,
        arguments: tc.function.arguments,
      },
    })
  );

  return { content, finishReason, toolCalls };
}

/**
 * Parse a streaming (SSE) OpenAI chat completion response.
 * Accumulates deltas and emits message_delta events as chunks arrive.
 */
async function parseStreamingResponse(
  body: ReadableStream<Uint8Array>,
  emitEvent: (event: StreamEvent) => void
): Promise<ParsedResponse> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let fullContent = "";
  let buffer = "";
  let finishReason: string | null = null;
  const toolCallAccumulators: Map<number, ToolCallAccumulator> = new Map();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    // Process complete SSE lines
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed === "data: [DONE]") continue;

      if (trimmed.startsWith("data: ")) {
        const jsonStr = trimmed.slice(6);
        try {
          const chunk = JSON.parse(jsonStr);
          const delta = chunk.choices?.[0]?.delta;
          const reason = chunk.choices?.[0]?.finish_reason;

          if (reason) {
            finishReason = reason;
          }

          if (delta?.content) {
            fullContent += delta.content;
            emitEvent({ type: "message_delta", content: delta.content });
          }

          // Accumulate tool call chunks
          if (delta?.tool_calls) {
            for (const tc of delta.tool_calls) {
              const index: number = tc.index ?? 0;
              if (!toolCallAccumulators.has(index)) {
                toolCallAccumulators.set(index, {
                  id: tc.id || "",
                  type: "function",
                  function: {
                    name: tc.function?.name || "",
                    arguments: tc.function?.arguments || "",
                  },
                });
              } else {
                const acc = toolCallAccumulators.get(index)!;
                if (tc.id) acc.id = tc.id;
                if (tc.function?.name) acc.function.name += tc.function.name;
                if (tc.function?.arguments) acc.function.arguments += tc.function.arguments;
              }
            }
          }
        } catch {
          // Skip malformed JSON chunks
        }
      }
    }
  }

  const toolCalls: ToolCall[] = Array.from(toolCallAccumulators.entries())
    .sort(([a], [b]) => a - b)
    .map(([, acc]) => ({
      id: acc.id,
      type: "function" as const,
      function: {
        name: acc.function.name,
        arguments: acc.function.arguments,
      },
    }));

  return { content: fullContent, finishReason, toolCalls };
}

/**
 * Main orchestration loop.
 *
 * Calls OpenRouter via Sapiom with chat messages and tool definitions.
 * If the LLM returns tool_calls, executes them, appends results, and loops.
 * Streams SSE events for tool status, results, and message content.
 *
 * Handles both streaming (SSE) and non-streaming (JSON) responses from the
 * upstream API, since the Sapiom payment flow may convert streaming requests
 * into non-streaming responses.
 */
export async function orchestrate(
  messages: ChatMessage[],
  sessionId: string | null,
  emitEvent: (event: StreamEvent) => void,
  phoneNumber?: string | null
): Promise<void> {
  const isVerified = !!sessionId;
  const systemPrompt = isVerified
    ? SYSTEM_PROMPT_BASE
    : SYSTEM_PROMPT_BASE + VERIFICATION_INSTRUCTIONS;
  const tools = isVerified
    ? TOOL_DEFINITIONS.filter((t) => !VERIFICATION_TOOLS.has(t.function.name))
    : TOOL_DEFINITIONS;

  const internalMessages: Array<
    | { role: "system" | "user" | "assistant"; content: string; tool_calls?: ToolCall[] }
    | ToolResultMessage
  > = [
    { role: "system", content: systemPrompt },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  const generatedImages: Array<{ filename: string; url: string }> = [];
  let imageCounter = 0;
  let iterations = 0;

  while (iterations < MAX_ITERATIONS) {
    iterations++;

    const requestBody = {
      model: MODEL,
      messages: internalMessages,
      stream: true,
      max_tokens: 16000,
      tools,
    };

    let response: Response | null = null;
    const LLM_MAX_ATTEMPTS = 3;
    for (let attempt = 0; attempt < LLM_MAX_ATTEMPTS; attempt++) {
      // Increasing backoff: first retry waits 1s, second waits 2s.
      // (Previously inverted — the first retry waited longer than the second.)
      const backoffMs = attempt === 0 ? 1000 : 2000;
      try {
        response = await sapiomFetch("openrouter", "/v1/chat/completions", {
          method: "POST",
          body: requestBody,
          agentName: phoneNumber || undefined,
        });
      } catch (err) {
        if (attempt < LLM_MAX_ATTEMPTS - 1) {
          await new Promise((r) => setTimeout(r, backoffMs));
          continue;
        }
        const raw = err instanceof Error ? err.message : "Failed to reach AI service";
        const friendly = friendlyError(null, raw);
        emitEvent({
          type: "error",
          message: friendly.message,
          code: friendly.code,
        });
        return;
      }

      // Retry on 5xx server errors
      if (response.status >= 500 && attempt < LLM_MAX_ATTEMPTS - 1) {
        await response.text().catch(() => {}); // drain body
        await new Promise((r) => setTimeout(r, backoffMs));
        continue;
      }
      break;
    }

    // After the retry loop, response is guaranteed non-null
    const res = response!;

    if (!res.ok) {
      const errorText = await res.text().catch(() => "Unknown error");
      const friendly = friendlyError(res.status, errorText);
      emitEvent({
        type: "error",
        message: friendly.message,
        code: friendly.code,
      });
      return;
    }

    if (!res.body) {
      emitEvent({ type: "error", message: "No response body from AI service" });
      return;
    }

    // Detect whether we got a streaming (SSE) or non-streaming (JSON) response.
    // The Sapiom payment flow may return a non-streaming response even when
    // stream: true was requested.
    const contentType = res.headers.get("content-type") || "";
    const isStreaming = contentType.includes("text/event-stream");

    let parsed: ParsedResponse;
    try {
      if (isStreaming) {
        parsed = await parseStreamingResponse(res.body, emitEvent);
      } else {
        // Non-streaming: read full body and parse as JSON
        const text = await res.text();
        const data = JSON.parse(text);
        parsed = parseNonStreamingResponse(data, emitEvent);
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : "Failed to parse AI response";
      const friendly = friendlyError(null, raw);
      emitEvent({
        type: "error",
        message: friendly.message,
        code: friendly.code,
      });
      return;
    }

    // Check if we got tool calls
    const hasToolCalls =
      (parsed.finishReason === "tool_calls" || parsed.toolCalls.length > 0) &&
      parsed.toolCalls.length > 0;

    if (hasToolCalls) {
      // Append the assistant message with tool_calls to history.
      // Use null for content when the assistant only made tool calls,
      // as some providers reject empty strings.
      internalMessages.push({
        role: "assistant",
        content: parsed.content || " ",
        tool_calls: parsed.toolCalls,
      } as typeof internalMessages[number]);

      // Execute each tool call
      for (const toolCall of parsed.toolCalls) {
        // Wrap emitEvent to inject callId for tool_status events
        const toolEmit = (event: StreamEvent) => {
          if (event.type === "tool_status" || event.type === "tool_result") {
            emitEvent({ ...event, callId: toolCall.id } as StreamEvent);
          } else {
            emitEvent(event);
          }
        };

        const executor = TOOL_EXECUTORS[toolCall.function.name];

        if (!executor) {
          const errorMsg = `Unknown tool: ${toolCall.function.name}`;
          toolEmit({
            type: "tool_status",
            tool: toolCall.function.name,
            status: "error",
            message: errorMsg,
          });
          internalMessages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify({ error: errorMsg }),
          });
          continue;
        }

        let args: Record<string, unknown>;
        try {
          const rawArgs = toolCall.function.arguments.trim();
          args = rawArgs ? JSON.parse(rawArgs) : {};
        } catch {
          const errorMsg = `Failed to parse arguments for ${toolCall.function.name}`;
          toolEmit({
            type: "tool_status",
            tool: toolCall.function.name,
            status: "error",
            message: errorMsg,
          });
          internalMessages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify({ error: errorMsg }),
          });
          continue;
        }

        // Retry tool execution once on transient failures
        let result: unknown;
        let toolFailed = false;
        for (let toolAttempt = 0; toolAttempt < 2; toolAttempt++) {
          try {
            result = await executor(args, toolEmit, { agentName: phoneNumber || undefined });
            toolFailed = false;
            break;
          } catch (err) {
            const errorMsg = err instanceof Error ? err.message : "Tool execution failed";

            // Detect spending limit / rate limit from tool errors (don't retry these)
            const statusMatch = errorMsg.match(/\((\d{3})\)/);
            const statusCode = statusMatch ? parseInt(statusMatch[1], 10) : null;
            if (statusCode === 402 || statusCode === 403 || statusCode === 429) {
              const friendly = friendlyError(statusCode, errorMsg);
              emitEvent({ type: "error", message: friendly.message, code: friendly.code });
              return;
            }

            if (toolAttempt === 0) {
              // Emit retrying status and wait before second attempt
              toolEmit({
                type: "tool_status",
                tool: toolCall.function.name,
                status: "running",
                message: "Retrying...",
              });
              await new Promise((r) => setTimeout(r, 1000));
              continue;
            }
            toolFailed = true;
            toolEmit({
              type: "tool_status",
              tool: toolCall.function.name,
              status: "error",
              message: errorMsg,
            });
            internalMessages.push({
              role: "tool",
              tool_call_id: toolCall.id,
              content: JSON.stringify({ error: errorMsg }),
            });
          }
        }

        if (toolFailed) continue;

        {
          // Check for needs_input pattern — pause the loop so the client
          // can collect user input (e.g., verification code)
          if (
            result &&
            typeof result === "object" &&
            "needs_input" in result &&
            (result as Record<string, unknown>).needs_input
          ) {
            toolEmit({
              type: "tool_status",
              tool: toolCall.function.name,
              status: "needs_input",
              message: (result as Record<string, unknown>).message as string | undefined,
            });

            // Push the tool result so context is preserved if the client
            // resumes the conversation with a follow-up message
            internalMessages.push({
              role: "tool",
              tool_call_id: toolCall.id,
              content: JSON.stringify(result),
            });

            return; // Exit the loop — client will resume with user input
          }

          // Track generated images for the website_ready event
          if (
            toolCall.function.name === "generate_image" &&
            result &&
            typeof result === "object" &&
            "url" in result
          ) {
            imageCounter++;
            generatedImages.push({
              filename: `image-${imageCounter}.jpg`,
              url: (result as { url: string }).url,
            });
          }

          internalMessages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify(result),
          });
        }
      }

      // Emit a "building" status before looping back to the LLM
      emitEvent({
        type: "tool_status",
        tool: "build_website",
        status: "running",
        message: "Building your website...",
      });

      // Loop back — let the LLM process tool results
      continue;
    }

    // Normal completion — emit message_complete and check for HTML
    if (parsed.content) {
      emitEvent({ type: "message_complete", content: parsed.content });

      const html = extractHTML(parsed.content);
      if (html) {
        const css = extractCSS(html);
        emitEvent({ type: "website_ready", html, css, images: generatedImages });
      }
    }

    // Done — exit the loop
    return;
  }

  // Max iterations exceeded
  emitEvent({
    type: "error",
    message: `Orchestrator exceeded maximum iterations (${MAX_ITERATIONS}). Stopping to prevent infinite loop.`,
  });
}
