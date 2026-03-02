# Build an AI Website Builder with Vercel AI SDK + Sapiom MCP

## What We're Building

A web app where users describe a website in natural language and an AI agent builds it — searching the web for real content, generating custom images, and writing the HTML/CSS. The result renders live in a preview panel.

The agent gets all of its capabilities from the **Sapiom MCP server** — a remote MCP server that gives AI agents access to web search, image generation, phone verification, governance (agents & spending rules), and more through a single API key. Connect to it using the Vercel AI SDK's MCP support. Everything goes through the MCP — there are no separate REST APIs or SDKs to integrate.

## Requirements

### Core Flow

1. User describes a website in a chat panel (e.g., "Build me a landing page for a coffee shop in Portland")
2. The AI agent searches the web for relevant content about the topic
3. The agent generates custom images (hero image, logo, backgrounds) that match the website theme
4. The agent writes a complete, self-contained HTML page using the real content and generated images
5. The website renders live in a preview panel next to the chat
6. User can iterate ("Make the header bigger", "Add a testimonials section")
7. User can export the finished site as a zip file

Users can also provide a URL and ask the agent to build something similar — e.g., "Make me a site like stripe.com but for my dog walking business." The agent should screenshot the reference site for visual inspiration, fetch its content to understand the structure, then build an original site inspired by it.

### Tech Stack

- **Next.js 15** (App Router) with TypeScript and Tailwind CSS
- **Vercel AI SDK** (`ai` package) for LLM orchestration and streaming
- **Sapiom MCP** for all agent tools — web search, image generation, screenshots, page fetching, phone verification, agent management, spending rules
- **Anthropic Claude** as the LLM (via `@ai-sdk/anthropic`)
- **JSZip** for client-side zip export

### Environment

Three env vars:
- `ANTHROPIC_API_KEY` — powers the LLM
- `SAPIOM_MCP_URL` — Sapiom MCP server endpoint (get this from https://sapiom.ai)
- `SAPIOM_API_KEY` — single key for all Sapiom services (get one at https://app.sapiom.ai/settings)

### UI Layout

Side-by-side split view:
- **Left panel**: Chat interface with message history, inline tool status indicators (e.g., "Searching the web...", "Generating image..."), and a text input
- **Right panel**: Live preview of the generated website in an iframe, with an export button

Include a header bar with the app title and a link to sign up for Sapiom.

### Agent Behavior

The system prompt should instruct the agent to:
- Search the web once for relevant information when building a website
- Generate 1-3 custom images appropriate for the site
- When given a reference URL, screenshot it for visual design reference and fetch its content to understand the layout and structure — then build an original site inspired by it, not a copy
- Write a complete, self-contained HTML document (all styles inline in a `<style>` tag, no external dependencies)
- Use modern CSS, responsive design, and real content from search results
- Output the raw HTML (not wrapped in markdown code fences) so it can be extracted and rendered

### Tool Status

Show real-time feedback as the agent works — spinners while tools are running, checkmarks when they complete. The Vercel AI SDK provides tool invocation state on each message; use this to drive the UI.

### Export

Let users download the generated site as a zip containing `index.html` and `styles.css`.

### Phone Verification & Spending Controls (Important)

This is the most novel part of the demo and the hardest to get right. The app uses Sapiom's phone verification and governance tools — **all available through the same MCP server** — to implement **identity-gated spending**. Each user verifies their phone number, which creates a per-user spending limit so no single user can rack up unlimited charges against your Sapiom API key.

#### The Problem This Solves

You're deploying a public demo that calls paid services (web search, image generation). Without controls, anyone could hit your API and run up your bill. You need:
1. A way to identify each user (phone verification)
2. A way to limit each user's spend (per-user spending rules)
3. A way to attribute API calls to the right user (agent names)

#### How It Works — Three Layers (All via MCP)

All three layers use tools from the same Sapiom MCP server. No separate APIs, no SDKs, no additional endpoints.

**Layer 1: Phone Verification**

The Sapiom MCP server has tools for SMS verification. The flow:
1. The AI agent asks the user for their phone number
2. Agent calls the MCP's verify-send tool → user receives an SMS code
3. User enters the code in the chat
4. Agent calls the MCP's verify-check tool → returns success + a verification ID

This is handled entirely through the normal AI tool-calling loop — the agent decides when to verify, calls the MCP tools, and the frontend detects verification-related tool invocations to show appropriate UI (phone input, code input, success badge).

**Layer 2: Agent & Spending Rule Creation**

After successful phone verification, use the MCP's governance tools to set up per-user spending controls:

1. **Create an Agent** — the MCP has an agent-creation tool. Register the user's phone number as a named "agent" in your Sapiom account (e.g., label: "+15551234567", name: "+15551234567"). This returns an agent UUID.
2. **Create a Spending Rule** — the MCP has a spending-rule-creation tool. Attach a rolling dollar limit to that agent (e.g., $1 over 30 days, measurement type: sum of payment amounts, scoped to the agent's UUID). This caps how much that phone number can spend across all Sapiom services.

You can also use the MCP's list-agents and list-spending-rules tools to check whether an agent or rule already exists before creating duplicates.

The agent creation and rule creation can be done either:
- **By the AI agent itself** — add instructions to the system prompt telling the agent to create an agent + rule after successful verification, or
- **By server-side code** — after detecting a successful verification in a tool result, call the MCP tools programmatically from your API route to create the agent and rule

The second approach is more reliable since it doesn't depend on the LLM following instructions correctly.

**Layer 3: Agent Name Attribution**

Once a user is verified and has an agent, every subsequent paid tool call (search, image generation, etc.) needs to include the user's phone number as the `agentName` parameter. The Sapiom MCP's paid tools accept an optional `agentName` parameter for exactly this purpose. This tells Sapiom "this call is being made on behalf of this agent" — which is how spending rules are enforced.

When the spending rule's limit is reached, subsequent tool calls with that `agentName` will fail with an "Insufficient balance" error. Calls without an `agentName` (or with a different agent name) are unaffected.

#### Request Gating

Every chat request from a verified user should be validated before processing:
1. Frontend sends `sessionId` + `phoneNumber` with each request
2. Backend uses the MCP's list-agents and list-spending-rules tools to verify: does an agent exist for this phone number? Does it have a spending rule?
3. If yes → proceed. If no → reject with 403.
4. Cache confirmed phone numbers in memory to avoid checking on every request.

This prevents session spoofing — even if someone fabricates a sessionId, the backend verifies the phone number has a registered agent and spending rule.

#### Edge Cases to Handle

- **Agent already exists**: Sapiom may implicitly create an agent when you use `agentName` on a tool call. Check the list of existing agents before creating, and handle duplicates gracefully.
- **Rule already exists**: Same — check before creating to avoid duplicate rules for the same phone number.
- **MCP tool errors**: The agent/rule creation tools can fail (network, permissions). Retry a few times, and show an error if it ultimately fails rather than letting the user through without limits.
- **Session persistence**: Store the verified session (phone + sessionId) in localStorage so users don't re-verify on every page load. Restore it on mount.
- **Spending limit hit**: When a user exhausts their spending rule, Sapiom MCP tools return an "Insufficient balance" error. Show a clear error message ("Spending limit reached") rather than a generic error. Don't auto-retry these.

#### What This Demonstrates

This is the "governance story" of the demo: a developer can deploy a public AI app backed by paid services, let unknown users try it, and guarantee that no single user can spend more than the configured limit — all through Sapiom's MCP. The phone number is the identity anchor, the spending rule is the guardrail, and the `agentName` parameter on every tool call is the enforcement mechanism. Everything flows through one MCP connection and one API key.

### Optional: Site History

Save generated sites to localStorage so users can revisit previous creations.
