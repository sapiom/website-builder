# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Sapiom Website Builder — an AI-powered "Lovable-style" demo where users describe a website in natural language and an LLM orchestrates building it using multiple Sapiom services through a single API key. The demo showcases multi-service orchestration, identity-gated spending via phone verification, and real-time tool status streaming.

This project is itself built using the **sapiom skill** (`/sapiom`) as a core development tool. When implementing Sapiom API integrations (Prelude verification, Linkup search, FAL image generation, OpenRouter inference), use the sapiom skill to look up correct API endpoints, request/response formats, and authentication patterns rather than guessing.

## Tech Stack

- **Framework:** Next.js (App Router) with Node.js API routes (Edge incompatible with `@sapiom/fetch`)
- **Styling:** Tailwind CSS
- **State:** React useState + localStorage (no database)
- **Streaming:** Server-Sent Events (SSE) for real-time tool status and response chunks
- **Preview:** iframe with `srcdoc`
- **Export:** JSZip (client-side zip generation)
- **AI Orchestration:** Hand-rolled (no Vercel AI SDK) — direct fetch to Sapiom OpenRouter

## Common Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server
npm run build        # Production build
npm run lint         # Run linter
```

## Architecture

### Backend: `/app/api/chat/route.ts`

Single streaming endpoint that implements the orchestration loop:
1. Receives chat messages + optional sessionId
2. Calls OpenRouter (via Sapiom) with tool definitions
3. Executes tool calls through Sapiom services (Prelude, Linkup, FAL)
4. Streams SSE events back to client (tool status, results, website output, message chunks)

### Sapiom Services (all called via single Sapiom API key)

| Service | Purpose | Tool Names |
|---------|---------|------------|
| Prelude | Phone verification / session establishment | `verify_phone`, `check_verification` |
| Linkup | Web search for content/inspiration | `search_web` |
| FAL | Image generation (hero, logos, backgrounds) | `generate_image` |
| OpenRouter | LLM inference for orchestration | (implicit — drives the tool loop) |

### Key Library Modules (`/lib/`)

- **`sapiom.ts`** — Sapiom fetch wrapper setup
- **`tools.ts`** — Tool definitions (OpenAI function-calling format) and executor functions
- **`orchestrator.ts`** — Main LLM loop: call model → check for tool_calls → execute → feed results back → repeat
- **`stream.ts`** — SSE encoding/formatting helpers
- **`storage.ts`** — localStorage helpers for session and generated sites

### Frontend Layout

Side-by-side split: ChatPanel (left) + PreviewPanel (right). The ChatPanel includes inline ToolStatus indicators and a conditional VerificationInput for the phone/code flow. PreviewPanel renders generated HTML in an iframe and offers zip export.

### SSE Event Protocol

Events streamed from `/api/chat`:
- `tool_status` — tool running/complete/needs_input
- `tool_result` — tool execution result
- `website_ready` — final HTML/CSS/images payload
- `message_delta` / `message_complete` — streaming text
- `error` — error messages

### Session Flow

Phone verification (via Prelude) establishes a session. The sessionId acts as the Sapiom Agent ID for spending rules. Sessions and generated sites persist in localStorage only.

## Environment Variables

```
SAPIOM_API_KEY=     # Single API key for all Sapiom services
```

## Sapiom Integration

All Sapiom API calls go through `lib/sapiom.ts` which uses `@sapiom/fetch` to handle x402 payment negotiation. Key things to know:

- **Service URLs:** `https://{service}.services.sapiom.ai{path}` (NOT `api.sapiom.com`)
- **SDK incompatible with Edge Runtime** — API routes must use `runtime = "nodejs"`
- **SDK payment retry breaks streaming** — the orchestrator handles both SSE and non-streaming JSON responses
- **Use `/sapiom` skill** to look up API endpoints and field names before implementing new service calls — don't guess from the design doc, as field names may differ (e.g., Linkup uses `q` not `query`)

Detailed debugging notes and API gotchas are in the Claude auto-memory at `memory/sapiom-integration.md`.

## Recording Integration Notes

When debugging Sapiom API integrations or discovering gotchas (wrong field names, incompatible runtimes, response format surprises, etc.), **record findings** in the Claude auto-memory:
- Update `memory/sapiom-integration.md` with API-specific gotchas
- Update `memory/MEMORY.md` with high-level lessons learned
- This saves future sessions from repeating the same debugging

## Design Document

The full design spec is at `plans/sapiom-website-builder/design.md`. Consult it for detailed data flow diagrams, tool parameter schemas, error handling matrix, and the demo script.
