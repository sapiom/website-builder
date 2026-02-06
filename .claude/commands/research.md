---
description: Research codebase by spawning parallel subagents - preserves main context
---

# Codebase Research

You've been asked to research the codebase. Use the Task tool to spawn specialized subagents.

## Available Subagents

| subagent_type | Use For |
|---------------|---------|
| `codebase-locator` | Find WHERE files live |
| `codebase-analyzer` | Understand HOW code works |
| `codebase-pattern-finder` | Find EXAMPLES of patterns |
| `rules-engine-sme` | Rules, conditions, execution |
| `ledger-sme` | Accounting, double-entry, balances |
| `sdk-sme` | SDK, sapiom-js, @sapiom/* |
| `x402-gateways-sme` | X402 gateways, apps/, payment-gated APIs |
| `billing-sme` | Billing, Stripe, charges, payment methods |
| `iam-sme` | Auth, permissions, orgs, API keys, JWT |
| `transactions-sme` | Transaction lifecycle, activity, data access |

## Instructions

1. **Identify the question type** and select appropriate subagent(s)
2. **Spawn in parallel with `run_in_background: true`** - Use multiple Task calls in a single message for independent research. ALWAYS set `run_in_background: true` so results go to an output file instead of consuming main session context.
3. **Read output files** - When subagents complete, use the Read tool on their output files to get results
4. **Synthesize findings** - Combine results into a coherent answer with code references

## Example

For "How do rules evaluate?":

```
Task(subagent_type="rules-engine-sme", prompt="How are rules evaluated during authorization?", run_in_background=true)
Task(subagent_type="codebase-locator", prompt="Find all files related to rule evaluation", run_in_background=true)
// Wait for completion, then Read output files to get results
```

## Response Format

```markdown
## Research: [Question]

### Summary
[2-3 sentences]

### Key Findings
[Synthesized from subagents with file:line references]

### Code References
| File | Lines | Description |
|------|-------|-------------|
```

## Rules

- Document what EXISTS, not what SHOULD BE
- Include specific line numbers
- Synthesize, don't concatenate
