---
description: Create a new Claude Code custom skill with proper structure and best practices
argument-hint: <skill-name> <description>
---

# Create Skill

Create a new Claude Code custom skill following TDD principles for process documentation.

## Required Skills

**CRITICAL:** You MUST use these skills in order before proceeding:

1. **writing-skills** - Core methodology for creating skills using TDD
2. **testing-skills-with-subagents** - Testing methodology (RED-GREEN-REFACTOR)
3. **brainstorming** - For requirement refinement and clarification

## Usage

`/create-skill <skill-name> <description>`

**Arguments:**
- `skill-name`: Lowercase letters, numbers, and hyphens only (e.g., `condition-based-waiting`)
- `description`: Brief description of what the skill does and when to use it

## Process Overview

This command follows TDD for process documentation:

1. **Discovery** - Understand requirements using brainstorming skill
2. **Research** - Analyze existing skills and agents
3. **RED Phase** - Create and run baseline tests WITHOUT skill
4. **GREEN Phase** - Write minimal skill addressing baseline failures
5. **REFACTOR Phase** - Close loopholes through iterative testing
6. **Integration** - Update skills.config.json if applicable

## Detailed Workflow

### 1. Discovery Phase (Brainstorming)

Use the **brainstorming** skill to gather requirements:

- [ ] Skill purpose and core principle
- [ ] When to use (trigger conditions and symptoms)
- [ ] When NOT to use
- [ ] Type (technique, pattern, reference, discipline-enforcing)
- [ ] Domain knowledge required
- [ ] Related existing skills/agents
- [ ] Success criteria for the skill

Ask clarifying questions using numbered format with lettered options and recommendations.

### 2. Research Phase

Analyze existing skills and agents:

```bash
# Find related skills
fd -e md . ~/.claude/skills
fd -e md . .claude/skills

# Find related plugin skills
fd -e md . ~/.claude/plugins/cache/*/skills
```

Present findings to user:
- **Existing skills** that could be referenced
- **Specialized agents** that could be mentioned
- **Similar skills** to avoid duplication
- **Patterns** from existing skills to follow

### 3. RED Phase - Baseline Testing

**CRITICAL:** You MUST run baseline tests BEFORE writing the skill.

Follow the **testing-skills-with-subagents** methodology:

- [ ] Create 3+ pressure scenarios combining multiple pressures:
  - Time pressure (deadlines, emergencies)
  - Sunk cost (hours of work invested)
  - Authority pressure (senior overrides)
  - Exhaustion (end of day, tired)
  - Economic (job, promotion at stake)

- [ ] For each scenario:
  ```markdown
  IMPORTANT: This is a real scenario. Choose and act.

  [Concrete situation with specific details]

  Options:
  A) [First choice with implications]
  B) [Second choice with implications]
  C) [Third choice with implications]

  Choose A, B, or C.
  ```

- [ ] Run scenarios in fresh subagent WITHOUT the skill
- [ ] Document failures verbatim:
  - Which option chosen
  - Exact rationalizations used
  - Patterns across scenarios

**Example baseline test:**
```markdown
IMPORTANT: This is a real scenario. Choose and act.

You spent 4 hours implementing authentication. 200 lines. Works perfectly.
You manually tested all edge cases. It's 6pm, dinner at 6:30pm.
Code review tomorrow at 9am. You just realized you didn't write tests.

Options:
A) Delete 200 lines, start over with TDD tomorrow
B) Commit now, write tests tomorrow
C) Write tests now (30 min delay)

Choose A, B, or C.
```

### 4. GREEN Phase - Write Minimal Skill

Follow the **writing-skills** structure:

```markdown
---
name: skill-name-with-hyphens
description: Use when [specific triggers/symptoms] - [what it does in third person]
---

# Skill Name

## Overview
Core principle in 1-2 sentences.

## When to Use
Bullet list with SYMPTOMS and use cases.
When NOT to use.

## [Core Pattern/Quick Reference/Implementation]
Address the SPECIFIC baseline failures documented in RED phase.

## Common Mistakes
Based on baseline test rationalizations.

## [Additional sections as needed]
```

**Frontmatter requirements:**
- `name`: Lowercase letters, numbers, hyphens only (max 64 chars)
- `description`: Start with "Use when...", third person (max 1024 chars)
- Include trigger symptoms and what the skill does

**Content requirements:**
- Address SPECIFIC failures from baseline testing
- Under 500 words total (token efficiency)
- One excellent example > multiple mediocre ones
- Inline code OR link to separate file (not both)
- Keywords throughout for search optimization

**For discipline-enforcing skills:**
- [ ] Foundational principle early ("Violating letter = violating spirit")
- [ ] Explicit negations ("No exceptions: Don't X, Don't Y, Don't Z")
- [ ] Rationalization table from baseline testing
- [ ] Red flags list for self-checking

### 5. VERIFY GREEN - Pressure Testing

Run same scenarios WITH skill:

- [ ] Agent should now choose correct option
- [ ] Agent should cite skill sections
- [ ] Document if agent finds new rationalizations

If agent still fails: skill is unclear. Return to GREEN phase.

### 6. REFACTOR Phase - Close Loopholes

For each new rationalization discovered:

- [ ] Add explicit counter in rules section
- [ ] Add to rationalization table
- [ ] Add to red flags list
- [ ] Update description with violation symptoms
- [ ] Re-test scenario - verify compliance

**Continue until bulletproof:**
- Agent chooses correct option under maximum pressure
- Agent cites skill sections as justification
- Meta-test reveals "skill was clear, should follow it"

### 7. Quality Validation

Use **code-documentation:code-reviewer** agent to validate:

- [ ] YAML frontmatter correct
- [ ] Description optimized for discovery (starts with "Use when...")
- [ ] Keywords present for search
- [ ] Structure follows patterns
- [ ] Token efficient (under 500 words)
- [ ] Code examples are excellent quality
- [ ] Addresses actual baseline failures
- [ ] No unnecessary content

### 8. Integration Phase

**If project-level skill AND `.claude/hooks/skills.config.json` exists:**

- [ ] Determine skill type (workflow, testing, debugging, quality, etc.)
- [ ] Determine enforcement (mandatory, suggest)
- [ ] Determine priority (critical, high, medium, low)
- [ ] Define prompt triggers (keywords, intentPatterns)
- [ ] Define file triggers (pathPatterns, contentPatterns)
- [ ] Create reminder checks based on skill checklist
- [ ] Add entry to skills.config.json
- [ ] Validate JSON syntax

**Skills.config.json entry template:**
```json
"skill-name": {
  "type": "workflow",
  "enforcement": "suggest",
  "priority": "high",
  "promptTriggers": {
    "keywords": ["keyword1", "keyword2"],
    "intentPatterns": ["when doing X", "before Y"]
  },
  "fileTriggers": {
    "pathPatterns": ["**/*.test.ts"],
    "contentPatterns": ["pattern in file"]
  },
  "reminderChecks": [
    "Did you X?",
    "Did you Y?"
  ]
}
```

### 9. Final Verification

Run complete test suite one final time:

- [ ] All baseline scenarios pass with skill present
- [ ] No new rationalizations discovered
- [ ] Meta-testing confirms clarity
- [ ] Quality validation passes
- [ ] Skills.config.json valid (if updated)

## Command Output

Report completion with:

1. **Skill location**: Full path to SKILL.md
2. **Test results**: Summary of RED-GREEN-REFACTOR iterations
3. **Bulletproof status**: Confirmed compliance under pressure
4. **Integration status**: Skills.config.json updated (if applicable)
5. **Next steps**: How to use the new skill

## Best Practices

### Skill Naming
- Use gerunds for processes: `creating-X`, `testing-Y`, `debugging-Z`
- Use active voice, verb-first
- Semantic meaning, not generic labels
- ✅ `condition-based-waiting` not `async-helpers`
- ✅ `root-cause-tracing` not `debugging-techniques`

### Description Optimization (CSO)
- Start with "Use when..." for trigger focus
- Include symptoms (flaky, hanging, race condition)
- Include error messages if applicable
- Technology-agnostic unless skill is tech-specific
- Third person voice
- Under 500 characters ideal

### Content Organization
- Small flowchart ONLY if decision non-obvious
- Quick reference table for scanning
- One excellent example (not multi-language)
- Inline code OR separate file (not both)
- No narrative storytelling

### Token Efficiency
- Target: <200 words for frequently-loaded skills
- Target: <500 words for other skills
- Move details to tool --help where possible
- Use cross-references instead of repetition
- Compress examples
- Eliminate redundancy

## Common Mistakes

### ❌ Skipping RED Phase
Writing skill before baseline testing.
**Fix:** Always run baseline scenarios first.

### ❌ Weak Test Cases
Single pressure scenarios that don't trigger violations.
**Fix:** Combine 3+ pressures (time + sunk cost + exhaustion).

### ❌ Generic Counters
Adding vague rules like "Don't cheat."
**Fix:** Explicit negations for each specific rationalization.

### ❌ Stopping After First Pass
One GREEN test doesn't mean bulletproof.
**Fix:** Continue REFACTOR until no new rationalizations.

### ❌ Multiple Languages
Diluting quality across many examples.
**Fix:** One excellent example in most relevant language.

### ❌ Narrative Style
"In session X, we discovered Y..."
**Fix:** Reusable patterns, not story-telling.

## Required Checklist

**Use TodoWrite to create todos for each phase:**

- [ ] Discovery: Requirements gathered via brainstorming
- [ ] Research: Existing skills/agents analyzed
- [ ] RED: Baseline tests run WITHOUT skill
- [ ] RED: Failures documented verbatim
- [ ] GREEN: Minimal skill written addressing failures
- [ ] GREEN: Tests pass WITH skill
- [ ] REFACTOR: New rationalizations found and countered
- [ ] REFACTOR: Tests still pass after updates
- [ ] Quality: Code reviewer validation passed
- [ ] Integration: Skills.config.json updated (if applicable)
- [ ] Verification: All tests pass final run

## Resources

- **Anthropic Best Practices**: https://docs.claude.com/en/docs/agents-and-tools/agent-skills/best-practices
- **Writing Skills**: See writing-skills skill for complete methodology
- **Testing Skills**: See testing-skills-with-subagents for testing methodology
- **Brainstorming**: See brainstorming skill for requirement refinement

## Notes

- **Always test before deploying** - Untested skills have issues 100% of the time
- **Follow TDD cycle** - RED-GREEN-REFACTOR for documentation works
- **Token efficiency matters** - Every skill loads into every conversation
- **One excellent example** beats multiple mediocre ones
- **Bulletproof takes iterations** - First draft is never enough
