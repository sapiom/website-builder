// ── Data Models ──

export type StreamEvent =
  | { type: "tool_status"; tool: string; callId?: string; status: "running" | "complete" | "error" | "needs_input"; message?: string }
  | { type: "tool_result"; tool: string; result: unknown }
  | { type: "website_ready"; html: string; css: string; images: Array<{ filename: string; url: string }> }
  | { type: "message_delta"; content: string }
  | { type: "message_complete"; content: string }
  | { type: "error"; message: string; code?: string };

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface ToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string; // JSON string
  };
}

export interface ToolResultMessage {
  role: "tool";
  tool_call_id: string;
  content: string; // JSON string of result
}

export interface StoredSession {
  phoneNumber: string;
  sessionId: string;
  createdAt: number;
}

export interface StoredSite {
  id: string;
  prompt: string;
  html: string;
  css: string;
  images: Array<{ filename: string; url: string }>;
  createdAt: number;
}

// ── Verification State ──

export type VerificationState =
  | { step: "phone" }
  | { step: "code"; phoneNumber: string; verificationRequestId: string }
  | { step: "verified"; sessionId: string };

// ── Component Props ──

export interface ChatPanelProps {
  messages: ChatMessage[];
  toolStatuses: Map<string, StreamEvent & { type: "tool_status" }>;
  onSendMessage: (content: string) => void;
  isLoading: boolean;
  verificationState: VerificationState | null;
  onVerificationInput: (input: string) => void;
  error: { message: string; code?: string } | null;
  onRetry: () => void;
}

export interface PreviewPanelProps {
  html: string | null;
  css: string | null;
  images: Array<{ filename: string; url: string }>;
  onExport: () => void;
}

export interface ToolStatusProps {
  tool: string;
  status: "running" | "complete" | "error" | "needs_input";
  message?: string;
}

export interface VerificationInputProps {
  state: VerificationState;
  onSubmit: (input: string) => void;
}

// ── Tool System ──

export interface ToolDefinition {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>; // JSON Schema
  };
}

export interface ToolContext {
  agentName?: string;
}

export type ToolExecutor = (
  args: Record<string, unknown>,
  emitEvent: (event: StreamEvent) => void,
  context?: ToolContext
) => Promise<unknown>;
