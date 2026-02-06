import type { ChatMessage, StreamEvent, ToolCall, ToolResultMessage } from "@/types";
import { sapiomFetch } from "./sapiom";
import { TOOL_DEFINITIONS, TOOL_EXECUTORS } from "./tools";

const MODEL = "anthropic/claude-sonnet-4-20250514";
const MAX_ITERATIONS = 10;

const SYSTEM_PROMPT = `You are an expert web developer that builds beautiful, modern single-page websites.
You have access to tools that help you build better websites:
- search_web: Search the web for information, design inspiration, or real content to include

When a user asks you to build a website:
1. Use search_web to find relevant information about the topic (business details, industry trends, color schemes, etc.)
2. Use the search results to create a more accurate, content-rich website
3. Generate a complete, self-contained HTML page with inline CSS

Follow these rules for the HTML output:
1. Output a COMPLETE HTML document starting with <!DOCTYPE html> and including <html>, <head>, and <body> tags.
2. Put ALL styles in a single <style> tag inside <head>. Do not use external stylesheets.
3. Use modern CSS (flexbox, grid, custom properties, gradients, animations).
4. Make the design responsive using media queries.
5. Use a clean, professional color palette appropriate for the business/topic.
6. Include semantic HTML elements (header, nav, main, section, footer).
7. Add placeholder content that feels realistic (not lorem ipsum). Use search results to inform real content.
8. If image URLs are provided from previous tool calls, use them directly in <img> tags.
9. Do NOT use any external JavaScript libraries or CDN links.
10. The page must be fully self-contained and render correctly when opened as a standalone HTML file.

When generating the website, output ONLY the HTML code. Do not wrap it in markdown code fences. Do not include explanatory text before or after the HTML.`;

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

/**
 * Main orchestration loop.
 *
 * Calls OpenRouter via Sapiom with chat messages and tool definitions.
 * If the LLM returns tool_calls, executes them, appends results, and loops.
 * Streams SSE events for tool status, results, and message content.
 */
export async function orchestrate(
  messages: ChatMessage[],
  sessionId: string | null,
  emitEvent: (event: StreamEvent) => void
): Promise<void> {
  // Build internal message history that includes tool calls and results.
  // The OpenAI API expects tool results as messages with role "tool",
  // and assistant messages that triggered tool calls must include the tool_calls field.
  const internalMessages: Array<
    | { role: "system" | "user" | "assistant"; content: string; tool_calls?: ToolCall[] }
    | ToolResultMessage
  > = [
    { role: "system", content: SYSTEM_PROMPT },
    ...messages.map((m) => ({ role: m.role, content: m.content })),
  ];

  let iterations = 0;

  while (iterations < MAX_ITERATIONS) {
    iterations++;

    // Build the request body for OpenRouter
    const requestBody = {
      model: MODEL,
      messages: internalMessages,
      stream: true,
      tools: TOOL_DEFINITIONS,
    };

    let response: Response;
    try {
      response = await sapiomFetch("openrouter", "/api/v1/chat/completions", {
        method: "POST",
        body: requestBody,
      });
    } catch (err) {
      emitEvent({
        type: "error",
        message: err instanceof Error ? err.message : "Failed to reach AI service",
      });
      return;
    }

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error");
      emitEvent({
        type: "error",
        message: `AI service returned ${response.status}: ${errorText}`,
        code: String(response.status),
      });
      return;
    }

    if (!response.body) {
      emitEvent({ type: "error", message: "No response body from AI service" });
      return;
    }

    // Parse the streaming response (OpenAI SSE format)
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullContent = "";
    let buffer = "";
    let finishReason: string | null = null;
    const toolCallAccumulators: Map<number, ToolCallAccumulator> = new Map();

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Process complete SSE lines
        const lines = buffer.split("\n");
        // Keep the last incomplete line in the buffer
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
    } catch (err) {
      emitEvent({
        type: "error",
        message: err instanceof Error ? err.message : "Stream reading failed",
      });
      return;
    }

    // Check if we got tool calls
    if (finishReason === "tool_calls" && toolCallAccumulators.size > 0) {
      // Build the ToolCall array from accumulators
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

      // Append the assistant message with tool_calls to history
      internalMessages.push({
        role: "assistant",
        content: fullContent || "",
        tool_calls: toolCalls,
      });

      // Execute each tool call
      for (const toolCall of toolCalls) {
        const executor = TOOL_EXECUTORS[toolCall.function.name];

        if (!executor) {
          // Unknown tool — report error to LLM so it can recover
          const errorMsg = `Unknown tool: ${toolCall.function.name}`;
          emitEvent({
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
          args = JSON.parse(toolCall.function.arguments);
        } catch {
          const errorMsg = `Failed to parse arguments for ${toolCall.function.name}`;
          emitEvent({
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

        try {
          const result = await executor(args, emitEvent);
          internalMessages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify(result),
          });
        } catch (err) {
          const errorMsg = err instanceof Error ? err.message : "Tool execution failed";
          emitEvent({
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

      // Loop back — let the LLM process tool results
      continue;
    }

    // Normal completion — emit message_complete and check for HTML
    if (fullContent) {
      emitEvent({ type: "message_complete", content: fullContent });

      const html = extractHTML(fullContent);
      if (html) {
        const css = extractCSS(html);
        emitEvent({ type: "website_ready", html, css, images: [] });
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
