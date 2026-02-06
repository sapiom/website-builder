# Sapiom Website Builder

## Problem Statement

Sapiom needs a compelling demo that showcases multi-service orchestration through a single API key. Current demos show individual service calls, but don't demonstrate the "agentic" potential—an AI that dynamically decides when to search, generate images, and build output based on user intent.

The demo should also showcase Sapiom's governance features: identity-gated spending via phone verification, per-session spending limits, and dashboard visibility.

## Goals

1. **Demonstrate multi-service orchestration** - Show search → image gen → inference flowing through a single Sapiom API key
2. **Showcase identity-gated spending** - Phone verification creates a session that acts as an Agent ID with spending rules
3. **Create a "wow" moment** - User describes site → sees it built in real-time with tool status updates
4. **Drive dashboard engagement** - Link to Sapiom dashboard so users see real usage/costs
5. **Keep it simple** - localStorage, no database, minimal infrastructure

## Non-Goals

- Production-ready auth system
- Persistent cross-device storage
- Code editing / manual refinement
- Deployment to hosting (export only)

## Approach

Build a "Lovable-style" website builder where users describe what they want in natural language. An LLM orchestrates the build by calling Sapiom-powered tools: Prelude for verification, Linkup for research, FAL for images, and OpenRouter for inference.

The key insight: we hand-roll the AI orchestration (no Vercel AI SDK) so the demo is purely "one Sapiom API key does everything." The LLM decides when to verify, when to search, when to generate images—all tool calls flow through Sapiom.

## Design

### Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          Browser                                 │
│  ┌────────────────────┐     ┌────────────────────────────────┐  │
│  │   Chat Component   │     │     Preview Component          │  │
│  │                    │     │                                │  │
│  │  - Message list    │     │  <iframe srcdoc={html} />      │  │
│  │  - Input box       │     │                                │  │
│  │  - Tool status     │     │                                │  │
│  └─────────┬──────────┘     └────────────────────────────────┘  │
│            │                                                     │
│            │ POST /api/chat (streaming)                         │
│            ▼                                                     │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                    localStorage                           │   │
│  │  { phone, sessionId, generatedSites[] }                  │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Next.js Edge API                            │
│                                                                  │
│  /api/chat                                                      │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  1. Receive messages + sessionId (if exists)              │ │
│  │  2. Call OpenRouter with tools defined                     │ │
│  │  3. If tool_calls:                                         │ │
│  │     - Execute via Sapiom (Prelude/Linkup/FAL)             │ │
│  │     - Stream status updates to client                      │ │
│  │     - Return results to model                              │ │
│  │  4. Stream final response                                  │ │
│  └────────────────────────────────────────────────────────────┘ │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Sapiom Services                             │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Prelude    │  │   Linkup     │  │    FAL       │          │
│  │  (verify)    │  │  (search)    │  │  (images)    │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                  │
│  ┌──────────────────────────────────────────────────┐          │
│  │              OpenRouter (inference)              │          │
│  └──────────────────────────────────────────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

### Key Decisions

- **Edge API**: Keeps backend lightweight, good for streaming
- **Session as Agent ID**: Phone number hash or verification ID becomes the Sapiom agent identifier for spending rules
- **Streaming protocol**: Server-Sent Events (SSE) for real-time tool status + response chunks
- **Hand-rolled orchestration**: No Vercel AI SDK—direct fetch to Sapiom OpenRouter for maximum simplicity and demo clarity

### Tool Definitions

#### `verify_phone`
**Purpose:** Send verification code to establish session
**Sapiom Service:** Prelude

```typescript
{
  name: "verify_phone",
  description: "Send a verification code to the user's phone number to establish a session",
  parameters: {
    type: "object",
    properties: {
      phone_number: {
        type: "string",
        description: "Phone number in E.164 format (e.g., +14155551234)"
      }
    },
    required: ["phone_number"]
  }
}
```

#### `check_verification`
**Purpose:** Verify code and establish session
**Sapiom Service:** Prelude

```typescript
{
  name: "check_verification",
  description: "Verify the code the user entered. Returns session_id on success.",
  parameters: {
    type: "object",
    properties: {
      phone_number: { type: "string" },
      code: { type: "string", description: "6-digit verification code" }
    },
    required: ["phone_number", "code"]
  }
}
```

#### `search_web`
**Purpose:** Research for design inspiration, content, etc.
**Sapiom Service:** Linkup

```typescript
{
  name: "search_web",
  description: "Search the web for information, design inspiration, or content to include in the website",
  parameters: {
    type: "object",
    properties: {
      query: { type: "string", description: "Search query" },
      num_results: { type: "number", description: "Number of results (default 5)" }
    },
    required: ["query"]
  }
}
```

#### `generate_image`
**Purpose:** Create hero images, logos, backgrounds
**Sapiom Service:** FAL

```typescript
{
  name: "generate_image",
  description: "Generate an image for the website (hero image, logo, background, etc.)",
  parameters: {
    type: "object",
    properties: {
      prompt: { type: "string", description: "Image generation prompt" },
      aspect_ratio: {
        type: "string",
        enum: ["16:9", "1:1", "9:16"],
        description: "Image aspect ratio"
      }
    },
    required: ["prompt"]
  }
}
```

#### `generate_website`
**Purpose:** Assemble final HTML/CSS with assets
**Sapiom Service:** None (local assembly)

```typescript
{
  name: "generate_website",
  description: "Generate the final website HTML and CSS. Call this after gathering images and content.",
  parameters: {
    type: "object",
    properties: {
      html: { type: "string", description: "Complete HTML document" },
      css: { type: "string", description: "CSS styles" },
      images: {
        type: "array",
        items: {
          type: "object",
          properties: {
            filename: { type: "string" },
            url: { type: "string", description: "URL from generate_image result" }
          }
        }
      }
    },
    required: ["html", "css"]
  }
}
```

### Data Flow & Streaming Protocol

#### Message Flow

```
User: "Build me a landing page for a coffee shop called Bean There"
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────┐
│ POST /api/chat                                                  │
│ Body: { messages: [...], sessionId: null }                      │
└─────────────────────────────────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────┐
│ LLM (via Sapiom OpenRouter)                                     │
│ "User wants to build a site, but no session. Need to verify."   │
│                                                                  │
│ Returns: tool_calls: [{ name: "verify_phone", args: {...} }]    │
└─────────────────────────────────────────────────────────────────┘
                    │
                    ▼
         Stream to client: { type: "tool_status", tool: "verify_phone", status: "needs_input" }
         Client shows: "Enter your phone number to continue"
                    │
                    ▼
         User enters phone → Client sends to /api/chat
                    │
                    ▼
         ... verification flow completes, sessionId established ...
                    │
                    ▼
┌─────────────────────────────────────────────────────────────────┐
│ LLM continues with session                                       │
│                                                                  │
│ Returns: tool_calls: [{ name: "search_web", args: {...} }]      │
└─────────────────────────────────────────────────────────────────┘
                    │
                    ▼
         Stream: { type: "tool_status", tool: "search_web", status: "running" }
         Execute search via Sapiom Linkup
         Stream: { type: "tool_result", tool: "search_web", result: {...} }
                    │
                    ▼
         ... LLM calls generate_image, generate_website ...
                    │
                    ▼
         Stream: { type: "website_ready", html: "...", css: "...", images: [...] }
         Stream: { type: "message", content: "Here's your website!" }
```

#### SSE Event Types

```typescript
type StreamEvent =
  | { type: "tool_status"; tool: string; status: "running" | "complete" | "needs_input"; message?: string }
  | { type: "tool_result"; tool: string; result: unknown }
  | { type: "website_ready"; html: string; css: string; images: Array<{ filename: string; data: string }> }
  | { type: "message_delta"; content: string }  // Streaming text chunks
  | { type: "message_complete"; content: string }
  | { type: "error"; message: string }
```

#### localStorage Schema

```typescript
interface StoredSession {
  phoneNumber: string;
  sessionId: string;      // From Prelude verification
  createdAt: number;
}

interface StoredSite {
  id: string;
  prompt: string;
  html: string;
  css: string;
  images: Array<{ filename: string; data: string }>;  // base64
  createdAt: number;
}

// Keys
localStorage.setItem('sapiom_session', JSON.stringify(session));
localStorage.setItem('sapiom_sites', JSON.stringify(sites[]));
```

### Frontend Components

```
App
├── Header
│   ├── Logo
│   ├── "View in Dashboard" link
│   └── Session indicator (verified phone or "Not verified")
│
├── MainLayout (side-by-side)
│   ├── ChatPanel
│   │   ├── MessageList
│   │   │   ├── UserMessage
│   │   │   ├── AssistantMessage
│   │   │   └── ToolStatus (inline indicators)
│   │   │       ├── 🔍 Searching...
│   │   │       ├── 🎨 Generating image...
│   │   │       └── ✨ Building website...
│   │   │
│   │   ├── VerificationInput (conditional)
│   │   │   ├── PhoneInput
│   │   │   └── CodeInput
│   │   │
│   │   └── ChatInput
│   │       └── textarea + send button
│   │
│   └── PreviewPanel
│       ├── PreviewFrame (iframe with srcdoc)
│       ├── EmptyState ("Your website will appear here")
│       └── ExportButton (downloads zip)
│
└── Footer (optional)
    └── "Powered by Sapiom" + link
```

### File Structure

```
sapiom-website-builder/
├── app/
│   ├── layout.tsx              # Root layout with Tailwind
│   ├── page.tsx                # Main page (renders Builder)
│   ├── globals.css             # Tailwind imports
│   │
│   └── api/
│       └── chat/
│           └── route.ts        # Streaming chat endpoint
│
├── components/
│   ├── Builder.tsx             # Main side-by-side layout
│   ├── ChatPanel.tsx           # Chat interface
│   ├── MessageList.tsx         # Renders messages + tool status
│   ├── ChatInput.tsx           # Text input + send
│   ├── VerificationInput.tsx   # Phone + code inputs
│   ├── ToolStatus.tsx          # Inline status indicators
│   ├── PreviewPanel.tsx        # iframe + export button
│   └── Header.tsx              # Logo, dashboard link, session
│
├── lib/
│   ├── sapiom.ts               # Sapiom fetch wrapper setup
│   ├── tools.ts                # Tool definitions + executors
│   ├── orchestrator.ts         # Main LLM loop with tool handling
│   ├── stream.ts               # SSE encoding helpers
│   └── storage.ts              # localStorage helpers
│
├── types/
│   └── index.ts                # Shared types (StreamEvent, etc.)
│
├── .env.local                  # SAPIOM_API_KEY
├── package.json
├── tailwind.config.js
└── tsconfig.json
```

### Error Handling

| Error Type | Source | Handling |
|------------|--------|----------|
| **Verification failed** | Prelude | Show inline error, let user retry code |
| **Invalid phone** | Prelude | Show format hint, let user re-enter |
| **Spending limit hit** | Sapiom (402/403) | Show message: "Session limit reached. View usage in dashboard →" |
| **Service unavailable** | Any Sapiom service | Retry once, then show: "Service temporarily unavailable" |
| **Model error** | OpenRouter | Show generic "Something went wrong", log details |
| **Rate limit** | Sapiom (429) | Show: "Too many requests. Please wait a moment." |

The spending limit error is actually a **feature** for the demo—it demonstrates governance in action.

### Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js (App Router) |
| Styling | Tailwind CSS |
| Zip generation | JSZip (client-side) |
| Preview | iframe with srcdoc |
| State | React useState |
| Streaming | Server-Sent Events |

## Open Questions

1. **FAL availability** - Is FAL.ai live in Sapiom yet, or do we need a fallback (placeholder images)?

2. **Sapiom Agent ID setup** - How exactly do we configure the spending rule in Sapiom dashboard? Is it per-phone-hash or do we need to create agents programmatically?

3. **Model choice** - Which model for orchestration?
   - `anthropic/claude-3.5-sonnet` - Best tool use
   - `openai/gpt-4o` - Also strong
   - `openai/gpt-4o-mini` - Cheaper, might be good enough

4. **Image storage during session** - Generated images come back as URLs from FAL. Do those URLs persist long enough for export? May need to fetch and convert to base64 immediately.

## Future Enhancements (Post-MVP)

- Speech-to-text input via ElevenLabs
- Template selection ("Start from a restaurant template")
- Iteration ("Make the header bigger", "Change colors to blue")
- Multiple pages
- Mobile preview toggle

## Demo Script

1. Land on page, see empty builder
2. Type: "Build me a landing page for a coffee shop called Bean There"
3. LLM asks to verify → enter phone → enter code
4. Watch: 🔍 Searching... → 🎨 Generating hero... → 🎨 Generating logo... → ✨ Building...
5. Site appears in preview
6. Click "Export" → download zip
7. Open Sapiom dashboard → show usage breakdown
8. (Optional) Try another prompt, hit spending limit, show governance in action

## References

- [Sapiom AI Models docs](/capabilities/ai-models.mdx) - OpenRouter integration
- [Sapiom Verification docs](/capabilities/verify-users.mdx) - Prelude integration
- [Sapiom Search docs](/capabilities/search.mdx) - Linkup integration
- [Launch Demo Kickoff transcript](/knowledge-agent/eng/video-transcripts/2026-02-02-launch-demo-kickoff.md)
- [Launch Demo Synthesis](/knowledge-agent/eng/video-transcripts/2026-02-02-launch-demo-synthesis.md)
