import type { ToolDefinition, ToolExecutor, StreamEvent } from "@/types";
import { sapiomFetch } from "./sapiom";

// ── Tool Definitions (OpenAI function-calling format) ──

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  {
    type: "function",
    function: {
      name: "search_web",
      description:
        "Search the web for information, design inspiration, or content to include in the website",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Search query" },
          num_results: {
            type: "number",
            description: "Number of results (default 5)",
          },
        },
        required: ["query"],
      },
    },
  },
];

// ── Tool Executors ──

async function searchWeb(
  args: Record<string, unknown>,
  emitEvent: (event: StreamEvent) => void
): Promise<unknown> {
  const query = args.query as string;
  const numResults = (args.num_results as number) ?? 5;

  emitEvent({
    type: "tool_status",
    tool: "search_web",
    status: "running",
    message: `Searching for "${query}"...`,
  });

  const response = await sapiomFetch("linkup", "/v1/search", {
    method: "POST",
    body: { q: query, depth: "standard", outputType: "sourcedAnswer" },
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "Unknown error");
    throw new Error(`Linkup search failed (${response.status}): ${errorText}`);
  }

  const data = await response.json();

  emitEvent({
    type: "tool_status",
    tool: "search_web",
    status: "complete",
  });

  emitEvent({
    type: "tool_result",
    tool: "search_web",
    result: data,
  });

  return data;
}

export const TOOL_EXECUTORS: Record<string, ToolExecutor> = {
  search_web: searchWeb,
};
