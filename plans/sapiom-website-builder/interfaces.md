# Module Interfaces: Sapiom Website Builder

These contracts define boundaries between epics (and their sub-issues) within the Website Builder project.
Following these interfaces enables parallel development and prevents integration issues.

---

## Data Models

### StreamEvent

```typescript
type StreamEvent =
  | { type: "tool_status"; tool: string; status: "running" | "complete" | "error" | "needs_input"; message?: string }
  | { type: "tool_result"; tool: string; result: unknown }
  | { type: "website_ready"; html: string; css: string; images: Array<{ filename: string; url: string }> }
  | { type: "message_delta"; content: string }
  | { type: "message_complete"; content: string }
  | { type: "error"; message: string; code?: string };
```

**Owner:** Epic 1 (Walking Skeleton)
**Consumers:** All epics

### ChatMessage

```typescript
interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
```

**Owner:** Epic 1 (Walking Skeleton)
**Consumers:** All frontend epics

### ToolCall / ToolResult (OpenAI function-calling format)

```typescript
interface ToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string; // JSON string
  };
}

interface ToolResultMessage {
  role: "tool";
  tool_call_id: string;
  content: string; // JSON string of result
}
```

**Owner:** Epic 1 (Walking Skeleton) — types only; Epic 2 (Tool Loop) — execution
**Consumers:** Epics 2, 3, 4

### StoredSession

```typescript
interface StoredSession {
  phoneNumber: string;
  sessionId: string;
  createdAt: number;
}
```

**Owner:** Epic 4 (Phone Verification)
**Consumers:** Epic 1 (types only), Epic 5 (persistence)

### StoredSite

```typescript
interface StoredSite {
  id: string;
  prompt: string;
  html: string;
  css: string;
  images: Array<{ filename: string; url: string }>;
  createdAt: number;
}
```

**Owner:** Epic 1 (types), Epic 5 (persistence logic)
**Consumers:** Epic 5, Epic 6

---

## Component Interfaces

### Sapiom Fetch Wrapper (`lib/sapiom.ts`)

```typescript
async function sapiomFetch(
  service: string,
  path: string,
  options: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
  }
): Promise<Response>;
```

**Purpose:** Single wrapper for all Sapiom API calls. Attaches `SAPIOM_API_KEY` header.
**Owner:** Epic 1 (Walking Skeleton)
**Consumers:** Epics 2, 3, 4

### Tool Definition & Executor (`lib/tools.ts`)

```typescript
interface ToolDefinition {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>; // JSON Schema
  };
}

type ToolExecutor = (
  args: Record<string, unknown>,
  emitEvent: (event: StreamEvent) => void
) => Promise<unknown>;

// Registry
const TOOL_DEFINITIONS: ToolDefinition[];
const TOOL_EXECUTORS: Record<string, ToolExecutor>;
```

**Purpose:** Each tool registers a definition (for the LLM) and an executor (for the orchestrator).
**Owner:** Epic 2 (Tool Loop) — registry pattern; Epics 2/3/4 — individual tools
**Consumers:** Orchestrator (Epic 1/2)

Adding a new tool requires:
1. Add a `ToolDefinition` to `TOOL_DEFINITIONS` array
2. Add a `ToolExecutor` to `TOOL_EXECUTORS` map
3. No orchestrator changes needed

### Orchestrator (`lib/orchestrator.ts`)

```typescript
async function orchestrate(
  messages: ChatMessage[],
  sessionId: string | null,
  emitEvent: (event: StreamEvent) => void
): Promise<void>;
```

**Purpose:** Main LLM loop: call model -> check for tool_calls -> execute -> feed results back -> repeat.
**Owner:** Epic 1 (skeleton), Epic 2 (tool_calls handling)
**Consumers:** API route (Epic 1), Epics 3/4/6

Loop contract:
1. Call OpenRouter with messages + tool definitions
2. If response has `tool_calls`: execute each via `TOOL_EXECUTORS`, emit status events, append results to messages, go to step 1
3. If response has `content` (no tool_calls): stream `message_delta` events, emit `message_complete`, return
4. If a tool returns `{ needs_input: true }`: emit `tool_status` with `needs_input`, return (client resumes with user input)

### SSE Stream Helpers (`lib/stream.ts`)

```typescript
function encodeSSE(event: StreamEvent): string;
function createSSEStream(): {
  stream: ReadableStream;
  emit: (event: StreamEvent) => void;
  close: () => void;
};
```

**Owner:** Epic 1 (Walking Skeleton)
**Consumers:** API route (all epics)

### localStorage Helpers (`lib/storage.ts`)

```typescript
function getSession(): StoredSession | null;
function setSession(session: StoredSession): void;
function clearSession(): void;

function getSites(): StoredSite[];
function addSite(site: StoredSite): void;
function removeSite(id: string): void;
```

**Owner:** Epic 1 (types + stub), Epic 4 (session impl), Epic 5 (sites impl)
**Consumers:** Frontend components

---

## Component Props

### ChatPanel

```typescript
interface ChatPanelProps {
  messages: ChatMessage[];
  toolStatuses: Map<string, StreamEvent & { type: "tool_status" }>;
  onSendMessage: (content: string) => void;
  isLoading: boolean;
  verificationState: VerificationState | null;
  onVerificationInput: (input: string) => void;
}
```

**Owner:** Epic 1 (basic), Epic 4 (verification props)
**Consumers:** Builder component

### PreviewPanel

```typescript
interface PreviewPanelProps {
  html: string | null;
  css: string | null;
  images: Array<{ filename: string; url: string }>;
  onExport: () => void;
}
```

**Owner:** Epic 1 (preview), Epic 5 (export)
**Consumers:** Builder component

### ToolStatus

```typescript
interface ToolStatusProps {
  tool: string;
  status: "running" | "complete" | "error" | "needs_input";
  message?: string;
}
```

**Owner:** Epic 1 (component), Epic 2 (real data)
**Consumers:** MessageList

### VerificationInput

```typescript
type VerificationState =
  | { step: "phone" }
  | { step: "code"; phoneNumber: string }
  | { step: "verified"; sessionId: string };

interface VerificationInputProps {
  state: VerificationState;
  onSubmit: (input: string) => void;
}
```

**Owner:** Epic 4 (Phone Verification)
**Consumers:** ChatPanel

---

## Integration Points

### API Route <-> Orchestrator
**From:** `/app/api/chat/route.ts`
**To:** `orchestrate()` in `lib/orchestrator.ts`
**Contract:** Route creates SSE stream, passes `emit` callback to orchestrator. Orchestrator calls `emit(event)` for each SSE event. Route returns the stream as the Response.
**Tested by:** Epic 1 (basic flow), Epic 2 (tool flow)

### Orchestrator <-> Tool Executors
**From:** `orchestrate()` in `lib/orchestrator.ts`
**To:** `TOOL_EXECUTORS[toolName]()` in `lib/tools.ts`
**Contract:** Orchestrator looks up executor by tool name, calls it with parsed args and `emitEvent`. Executor returns result (JSON-serializable). Orchestrator wraps in `ToolResultMessage` and appends to message history.
**Tested by:** Epic 2 (search), Epic 3 (image), Epic 4 (verification)

### Client <-> API Route (SSE)
**From:** ChatPanel `fetch('/api/chat', ...)`
**To:** API route SSE stream
**Contract:** Client sends `POST { messages, sessionId }`. Server responds with `text/event-stream`. Each event is `data: {json}\n\n`. Client parses and dispatches by `type` field.
**Tested by:** Epic 1 (message streaming), Epic 2 (tool status)

### PreviewPanel <-> website_ready event
**From:** SSE stream `website_ready` event
**To:** PreviewPanel iframe `srcdoc`
**Contract:** `website_ready` contains `html` and `css` strings. Client assembles into full HTML document with `<style>` tag and sets as iframe `srcdoc`. Image URLs are embedded directly in the HTML.
**Tested by:** Epic 1 (basic preview), Epic 3 (with images)

### Export <-> StoredSite
**From:** Export button click
**To:** JSZip assembly
**Contract:** Takes current `html`, `css`, and `images` array. Creates zip with `index.html`, `styles.css`, and image files fetched from URLs.
**Tested by:** Epic 5

---

## Test Contracts

Each epic/sub-issue must:
1. Include manual test steps that can be run against `npm run dev`
2. Verify SSE events match the `StreamEvent` type exactly
3. Not break existing functionality from previous epics (incremental delivery)

---

## Invariants

Things that must always be true:
- All Sapiom API calls go through the `sapiomFetch` wrapper (single API key, single integration point)
- The orchestrator loop always terminates (max iterations guard to prevent infinite tool loops)
- `StreamEvent` types are the single source of truth for client-server communication
- Adding a new tool never requires changes to the orchestrator — only `TOOL_DEFINITIONS` and `TOOL_EXECUTORS`
- The app works without phone verification (unverified state is valid — verification is opt-in for the spending-gate demo)
- localStorage failures are handled gracefully (the app works even if storage is full/disabled)
- Generated HTML is self-contained (no external dependencies beyond image URLs)
