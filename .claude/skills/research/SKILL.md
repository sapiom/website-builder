---
name: research
description: Use proactively when user asks questions about how code works, where things are located, or needs to understand unfamiliar parts of the codebase. Delegates to specialized subagents to preserve main context.
---

# Codebase Research Skill

## Overview

This skill orchestrates parallel subagent research to answer questions about the codebase while preserving main conversation context. Use specialized subagents (SMEs, locators, analyzers) via the Task tool.

## When to Use

- "How does X work?"
- "Where is Y implemented?"
- "What patterns exist for Z?"
- Questions about rules, ledger, SDK, or domain-specific code
- Before implementing features in unfamiliar areas

## Research Workflow

### Step 1: Identify Research Type

| Question Type | Subagent(s) to Use |
|--------------|-------------------|
| "Where is X?" | `codebase-locator` |
| "How does X work?" | `codebase-analyzer` |
| "Show examples of X" | `codebase-pattern-finder` |
| Rules/conditions/execution | `rules-engine-sme` |
| Ledger/accounting/balances | `ledger-sme` |
| SDK/sapiom-js/@sapiom/* | `sdk-sme` |

### Step 2: Spawn Subagents in Parallel

Use the **Task tool** with appropriate `subagent_type` to spawn research agents.

**CRITICAL**: Spawn multiple agents in a SINGLE message for parallel execution:

```
Task 1: subagent_type="codebase-locator", prompt="Find all files related to transaction authorization"
Task 2: subagent_type="rules-engine-sme", prompt="How are rules evaluated during authorization?"
```

### Step 3: Wait for Results

All subagents must complete before synthesizing findings.

### Step 4: Synthesize Response

Combine subagent findings into a unified response:

```markdown
## Research: [Original Question]

### Summary
[2-3 sentences answering the question]

### Key Findings

#### [Area 1]
**Location**: `path/to/file.ts:123`
**How it works**: [Summary from subagent]

### Code References
| File | Lines | Description |
|------|-------|-------------|
| [Combined from subagents] |

### Architecture
[How pieces connect]
```

## Available Subagents

| Subagent | Tools | Purpose |
|----------|-------|---------|
| `codebase-locator` | Glob, Grep | Find WHERE files live |
| `codebase-analyzer` | Read, Grep, Glob | Understand HOW code works |
| `codebase-pattern-finder` | Read, Grep, Glob | Find EXAMPLES of patterns |
| `rules-engine-sme` | Read, Grep, Glob | Rules Engine domain expert |
| `ledger-sme` | Read, Grep, Glob | Accounting domain expert |
| `sdk-sme` | Read, Grep, Glob, WebFetch | SDK domain expert |
| `x402-gateways-sme` | Read, Grep, Glob | X402 gateway services expert |
| `billing-sme` | Read, Grep, Glob | Billing, Stripe, charges expert |
| `iam-sme` | Read, Grep, Glob | Auth, permissions, orgs expert |
| `transactions-sme` | Read, Grep, Glob | Transaction lifecycle, data access expert |

## Important Rules

1. **Always use Task tool** - Never do extensive reading in main conversation
2. **Spawn in parallel** - Independent research tasks should be parallel Task calls
3. **Use haiku model** - Subagents use haiku for speed/cost efficiency
4. **Document what exists** - Never suggest improvements or evaluate quality
5. **Include line numbers** - All code references need specific lines
6. **Synthesize, don't concatenate** - Combine findings into coherent answer

## Trigger Keywords

Automatically activate when user mentions:
- research, investigate, understand, explain
- how does, where is, where are
- rules, rule conditions, rule evaluation
- ledger, accounting, double-entry, assets
- sdk, sapiom-js, @sapiom/*
- x402, gateway, prelude, openrouter, linkup, fal, elevenlabs, apps
- billing, stripe, charges, payment methods
- auth, permissions, organizations, api keys, jwt
- transactions, activity, agents, services
