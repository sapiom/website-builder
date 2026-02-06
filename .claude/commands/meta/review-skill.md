---
description: Perform comprehensive code review, prompt review, and documentation review of a skill using TDD testing methodology
argument-hint: [skill-path] (optional - will prompt if not provided)
allowed-tools: Read, Glob, Grep, Task, WebFetch, Write, Skill
---

# Skill Comprehensive Review

Perform a critical code review, prompt review, and documentation review of a Claude Code skill using strict TDD testing methodology.

## Usage:

`/meta:review-skill [skill-path]`

**Examples:**
- `/meta:review-skill .claude/skills/backend-testing/SKILL.md`
- `/meta:review-skill` (will prompt for skill selection)

## Process:

<EXTREMELY-IMPORTANT>
**MANDATORY: You MUST use the writing-skills skill before proceeding.**

This skill contains the foundational requirements for skill structure, best practices, and quality standards that form the baseline for this review.

**MANDATORY: You MUST use the testing-skills-with-subagents skill and follow its strict TDD process.**

The review MUST follow RED-GREEN-REFACTOR methodology for testing the skill's effectiveness.
</EXTREMELY-IMPORTANT>

### 1. Skill Selection & Context Loading

**If skill path not provided:**
- Use Glob to find all SKILL.md files in .claude/skills/
- Present interactive list for user selection

**Load skill context:**
- Read SKILL.md and all reference files in the skill directory
- Note the skill's stated purpose and when-to-use criteria
- Identify if this is a discipline-enforcing, technique, pattern, or reference skill

### 2. Best Practices Compliance Check

**CRITICAL: Fetch and apply Claude Code official best practices:**

Use WebFetch to retrieve: https://docs.claude.com/en/docs/agents-and-tools/agent-skills/best-practices

**Review each file against:**

**Frontmatter (REQUIRED):**
- [ ] Only `name` and `description` fields present (no other fields)
- [ ] `name`: max 64 chars, lowercase/numbers/hyphens only
- [ ] `description`: max 1024 chars, third-person voice
- [ ] `description` starts with "Use when..." and includes triggering conditions
- [ ] `description` includes both WHAT it does and WHEN to use it

**Structure & Organization:**
- [ ] SKILL.md under 500 lines (or appropriately split with references)
- [ ] Reference files max 1 level deep (SKILL.md → reference.md only, no chains)
- [ ] Progressive disclosure pattern used appropriately
- [ ] Clear hierarchy: Overview → Quick Reference → Implementation → Details

**Token Budget Analysis:**
- [ ] Count total tokens across all skill files
- [ ] Getting-started/frequently-loaded: target <200 words
- [ ] Other skills: target <500 words
- [ ] Identify verbose sections that could be compressed
- [ ] Evaluate if content should move to reference files

**Content Quality:**
- [ ] Concise: challenges every sentence's token cost
- [ ] No time-sensitive information (or properly flagged as "legacy")
- [ ] Consistent terminology throughout
- [ ] Appropriate degrees of freedom (guidance vs scripts)
- [ ] Code examples solve problems, not templates
- [ ] Workflows include checklists where appropriate

**Cross-Model Compatibility:**
- [ ] Works with Haiku, Sonnet, and Opus models
- [ ] Complexity matches target model capability
- [ ] Clear enough for less capable models

### 3. TDD Testing Protocol (CRITICAL)

**MANDATORY: Follow RED-GREEN-REFACTOR cycle from testing-skills-with-subagents**

**Phase 1: RED - Baseline Testing (Watch It Fail)**

Research and identify appropriate agent types:
- Check available agents in the system (code-review, test-automator, etc.)
- Identify 2-3 agents most relevant to this skill's domain

Create pressure scenarios WITHOUT the skill:
- [ ] Design 3+ pressure scenarios combining: time, sunk cost, authority, exhaustion
- [ ] Use Task tool to dispatch test agents WITHOUT access to the skill
- [ ] Document exact agent behavior, choices, and rationalizations (verbatim)
- [ ] Identify patterns in failures and rationalization strategies

**Phase 2: GREEN - Test With Skill**

Run same scenarios WITH the skill:
- [ ] Dispatch same agents WITH the skill loaded
- [ ] Verify agents now comply with skill requirements
- [ ] Document compliance behavior and skill sections cited
- [ ] If agents still fail: identify gaps in skill documentation

**Phase 3: REFACTOR - Loophole Analysis**

Identify and document weaknesses:
- [ ] Capture any NEW rationalizations from GREEN phase
- [ ] Check if skill has explicit counters for common excuses
- [ ] Verify rationalization table exists and is comprehensive
- [ ] Check for "Red Flags" section that helps self-diagnosis
- [ ] Evaluate if CSO (Claude Search Optimization) includes violation symptoms

### 4. Documentation & Prompt Quality Review

**Clarity & Discoverability:**
- [ ] Name uses gerund form and semantic meaning (not generic labels)
- [ ] Keywords throughout for search (error messages, symptoms, tools)
- [ ] Examples are concrete and from real scenarios
- [ ] Quick reference table/bullets for scanning
- [ ] Common mistakes section present

**Flowchart Usage:**
- [ ] Flowcharts only used for non-obvious decisions
- [ ] No code in flowcharts
- [ ] Labels have semantic meaning (not step1, helper2)
- [ ] Markdown/tables used for reference material instead

**Code Examples:**
- [ ] One excellent example (not multi-language dilution)
- [ ] Complete and runnable
- [ ] Well-commented explaining WHY
- [ ] From real scenario, not contrived
- [ ] Ready to adapt, not fill-in-the-blank template

**Anti-Pattern Detection:**
- [ ] No narrative examples ("In session 2025-10-03...")
- [ ] No multi-language code dilution
- [ ] No code embedded in flowcharts
- [ ] No generic labels without semantic meaning

### 5. Reference File Evaluation

**For skills with reference files:**
- [ ] References are 1 level deep only (no chaining)
- [ ] Reference files are for: heavy reference (100+ lines) OR reusable tools
- [ ] Content that should be inline isn't pushed to references
- [ ] References have clear purpose and table of contents if long
- [ ] Total token budget across all files is reasonable

**Recommend splitting if:**
- SKILL.md > 500 lines AND contains separable reference material
- API docs, comprehensive syntax, or reusable scripts present
- Skill would benefit from progressive disclosure

**Recommend consolidating if:**
- Reference files < 50 lines (should be inline)
- Over-engineered splitting hurts readability
- Reference depth > 1 level (flatten the hierarchy)

### 6. Agent Deployment for Domain-Specific Review

**Research and deploy relevant specialized agents:**

Use available agents strategically:
- **code-review agents**: For skills with code examples, implementation patterns
- **test-automator agents**: For testing-related skills
- **documentation agents**: For reference-heavy skills
- **security agents**: For skills involving security practices
- **architecture agents**: For design pattern or architecture skills

Deploy 1-3 agents in parallel for specialized reviews:
- Provide agents with skill content and specific review criteria
- Request domain-specific feedback (e.g., "review testing patterns", "assess security guidance")
- Consolidate agent findings into final review

### 7. Generate Comprehensive Review Report

**Structure:**

```markdown
# Skill Review: [Skill Name]
**Review Date:** [Date]
**Skill Path:** [Path]

## Executive Summary

**Grade:** [A+ to F] / 100

**Overall Assessment:** [2-3 sentence summary]

**Critical Issues:** [Count]
**Important Issues:** [Count]
**Suggestions:** [Count]

**Recommendation:** [Ready for use / Needs revision / Requires major rework]

---

## Detailed Findings

### 1. Best Practices Compliance

**Frontmatter:** [Pass/Fail with details]
- name: ✓/✗ [details]
- description: ✓/✗ [details]

**Structure:** [Pass/Fail with details]
- Line count: [X lines] - ✓/✗
- Reference depth: ✓/✗
- Progressive disclosure: ✓/✗

**Token Budget:** [Pass/Fail]
- Total words: [X]
- Target: [Y]
- Assessment: [details]

[Continue for all best practices criteria...]

### 2. TDD Testing Results

**RED Phase (Baseline):**
- Scenarios tested: [number]
- Agent types used: [list]
- Observed failures: [summary]
- Key rationalizations: [list verbatim quotes]

**GREEN Phase (With Skill):**
- Compliance rate: [X/Y scenarios]
- Remaining gaps: [list]
- Agent feedback: [summary]

**REFACTOR Analysis:**
- Loopholes identified: [count and list]
- Rationalization table: [Present/Absent/Incomplete]
- Red flags section: [Present/Absent/Incomplete]
- Recommended additions: [list]

### 3. Documentation Quality

**Clarity:** [Score/10]
- [Specific findings]

**Discoverability:** [Score/10]
- [Specific findings]

**Examples:** [Score/10]
- [Specific findings]

### 4. Reference File Architecture

[If applicable]
- Depth: [X levels] - ✓/✗
- Purpose: [appropriate/inappropriate]
- Recommendations: [details]

### 5. Domain-Specific Agent Reviews

**[Agent Type 1] Review:**
[Agent's findings]

**[Agent Type 2] Review:**
[Agent's findings]

[Additional agents as deployed...]

---

## Issues by Priority

### Critical (Must Fix)

1. **[Issue Title]**
   - Location: [file:line or section]
   - Problem: [description]
   - Impact: [why critical]
   - Fix: [specific actionable recommendation]

[Continue...]

### Important (Should Fix)

[Same structure...]

### Suggestions (Nice to Have)

[Same structure...]

---

## Token Optimization Opportunities

[Specific sections/content that could be compressed with before/after examples]

---

## Recommended Refactoring

**Immediate:**
- [ ] [Action item]
- [ ] [Action item]

**Consider:**
- [ ] [Action item]
- [ ] [Action item]

---

## Skill Effectiveness Assessment

**Does this skill solve a real problem?** [Yes/No/Partially]
[Justification]

**Will agents naturally find and use it?** [Yes/No/Partially]
[Justification based on CSO analysis]

**Is it bulletproof against rationalization?** [Yes/No/Partially]
[Justification based on TDD testing]

---

## Final Grade Breakdown

- Best Practices Compliance: [Score]/25
- TDD Testing Results: [Score]/25
- Documentation Quality: [Score]/25
- Effectiveness & Discoverability: [Score]/25

**Total: [Score]/100 → Grade: [Letter]**

---

## Summary Recommendation

[Final paragraph with clear recommendation: approve as-is, minor revisions needed, or major rework required. Include 2-3 sentence rationale.]
```

**Save report to:**
- File: `[skill-directory]/REVIEW_[YYYY-MM-DD].md`
- Also output executive summary to chat

---

## Quality Gates

Before completing review, verify:
- [ ] Used writing-skills skill to load requirements
- [ ] Used testing-skills-with-subagents skill for TDD methodology
- [ ] Fetched official Claude Code best practices
- [ ] Checked ALL best practices criteria with specific pass/fail
- [ ] Ran RED-GREEN-REFACTOR testing cycle with agents
- [ ] Documented verbatim rationalizations from testing
- [ ] Researched and deployed relevant specialized agents
- [ ] Provided token counts and optimization recommendations
- [ ] Evaluated reference file architecture if present
- [ ] Generated comprehensive tiered report with grade
- [ ] Saved report to file and displayed summary

---

## Notes:

- This review is comprehensive and may take 15-30 minutes
- TDD testing requires spawning multiple test agents
- Specialized agent reviews run in parallel when possible
- Token budget analysis is critical for frequently-loaded skills
- Grade is based on objective criteria, not subjective preference
- Review focuses on: compliance, effectiveness, and discoverability
