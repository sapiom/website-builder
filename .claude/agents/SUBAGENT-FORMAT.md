# Subagent Configuration Guide

## File Format

All subagents in `.claude/agents/{name}/PROMPT.md` use this format:

```markdown
---
name: agent-name
description: Use proactively when [specific triggers]. [What it does].
tools: Read, Grep, Glob
---

[System prompt content here - this is what the subagent sees]
```

## Required Frontmatter Fields

| Field | Purpose | Example |
|-------|---------|---------|
| `name` | Identifier (lowercase, hyphens) | `rules-engine-sme` |
| `description` | When Claude should delegate (action-oriented) | `Use proactively when user asks about rules...` |
| `tools` | Allowed tools (restrict for focus) | `Read, Grep, Glob` |

## Optional Fields

| Field | Purpose | Example |
|-------|---------|---------|
| `model` | Override model (inherits from session by default) | `haiku`, `sonnet`, `opus` |

## Description Best Practices

**Action-oriented descriptions** help Claude auto-trigger subagents:

- **Good**: "Use proactively when user asks about rules, conditions, or evaluation logic"
- **Bad**: "Domain expert for Rules Engine"

Include:
- "Use proactively" - signals automatic delegation
- Specific keywords that should trigger the agent
- What the agent specializes in

## Tool Restrictions

Restrict tools based on agent role:

| Role | Tools | Rationale |
|------|-------|-----------|
| Locator | Glob, Grep | Find files, no reading |
| Analyzer | Read, Grep, Glob | Understand code |
| SME | Read, Grep, Glob | Domain research |
| SDK Expert | Read, Grep, Glob, WebFetch | May need external docs |

## Response Format

All subagents should return structured findings:

```markdown
## Summary
[1-2 sentences. Direct answer.]

## Findings

### [Finding Title]
**Location**: `path/to/file.ts:123-145`
**Purpose**: [1 sentence]
**Details**:
- [Specific detail]

## Code References
| File | Lines | Description |
|------|-------|-------------|
| `file.ts` | 123-145 | [What it does] |

## Patterns Observed
- **[Pattern]**: [Description]

## Connections
- Links to: `related.ts` ([why])
```

## Rules for Subagents

1. **NO narration** - Skip "I found..." or "After examining..."
2. **NO recommendations** - Don't say "You should..." or "Consider..."
3. **NO evaluations** - Don't say "well-designed" or "could be improved"
4. **Specific line numbers** - Always include exact lines
5. **Max 400 words** - Be concise
