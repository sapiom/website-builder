import type { ChatMessage, StreamEvent } from "@/types";
import { sapiomFetch } from "./sapiom";

const MODEL = "anthropic/claude-sonnet-4-20250514";
const MAX_ITERATIONS = 10;

const SYSTEM_PROMPT = `You are an expert web developer that builds beautiful, modern single-page websites.

When a user asks you to build a website, generate a complete, self-contained HTML page with inline CSS. Follow these rules:

1. Output a COMPLETE HTML document starting with <!DOCTYPE html> and including <html>, <head>, and <body> tags.
2. Put ALL styles in a single <style> tag inside <head>. Do not use external stylesheets.
3. Use modern CSS (flexbox, grid, custom properties, gradients, animations).
4. Make the design responsive using media queries.
5. Use a clean, professional color palette appropriate for the business/topic.
6. Include semantic HTML elements (header, nav, main, section, footer).
7. Add placeholder content that feels realistic (not lorem ipsum).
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
 * Main orchestration loop.
 *
 * Calls OpenRouter via Sapiom with chat messages and streams the response
 * back via SSE events. Structured for future tool_calls handling (Epic 2).
 */
export async function orchestrate(
  messages: ChatMessage[],
  sessionId: string | null,
  emitEvent: (event: StreamEvent) => void
): Promise<void> {
  let iterations = 0;

  while (iterations < MAX_ITERATIONS) {
    iterations++;

    // Build the request body for OpenRouter
    const requestBody = {
      model: MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...messages,
      ],
      stream: true,
      // Tool definitions will be added here in Epic 2:
      // tools: TOOL_DEFINITIONS,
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

    // Parse the streaming response (OpenRouter SSE format)
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let fullContent = "";
    let buffer = "";
    let finishReason: string | null = null;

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

              // Epic 2: Handle tool_calls here
              // if (delta?.tool_calls) { ... }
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

    // Emit the complete message
    emitEvent({ type: "message_complete", content: fullContent });

    // Check if the response contains HTML and emit website_ready
    const html = extractHTML(fullContent);
    if (html) {
      const css = extractCSS(html);
      emitEvent({ type: "website_ready", html, css, images: [] });
    }

    // Epic 2: If finish_reason === "tool_calls", execute tools and continue loop.
    // For now, we always break after one iteration.
    if (finishReason === "tool_calls") {
      // TODO (Epic 2): Execute tool calls, append results to messages, continue loop
      break;
    }

    // Normal completion — exit the loop
    break;
  }
}
