---
description: Break down an issue into well-scoped child issues
argument-hint: [issue-ids or project-name]
---

You are an AI assistant tasked with decomposing **Linear issues** (parents) into well-scoped child issues that respect project conventions **and explicit dependencies**.

## Hierarchy Context

```
Linear Project
├── Epic (parent issue)
│   ├── Sub-issue 1 ← THIS COMMAND CREATES THESE
│   ├── Sub-issue 2
│   └── Sub-issue 3
```

You will receive one or more Linear epic identifiers, or a project name:

<input>
# $ARGUMENTS
</input>

**Example usage:**

Single epic:
- `/eng:issue:expand SAP-123`
- `/eng:issue:expand https://linear.app/sapiom/issue/SAP-123`

Multiple epics (batch mode):
- `/eng:issue:expand SAP-11 SAP-12 SAP-13`
- `/eng:issue:expand SAP-11..SAP-16` (range syntax)

All epics in a project:
- `/eng:issue:expand --project "Audio Pipeline"`
- `/eng:issue:expand --project https://linear.app/sapiom/project/audio-pipeline`

---

## General Goal

Produce actionable sub-issues sized for standalone PRs **and** a clear dependency graph (DAG) so the team can work in parallel without ambiguity.

Each sub-issue should be completable by one developer in 1-3 days.

---

## Batch Mode

When expanding multiple epics at once:

### 1. Parse Input

Determine which epics to expand:
- **Multiple IDs**: `SAP-11 SAP-12 SAP-13` → list of specific issues
- **Range syntax**: `SAP-11..SAP-16` → expand to SAP-11, SAP-12, SAP-13, SAP-14, SAP-15, SAP-16
- **Project flag**: `--project "Audio Pipeline"` → use `list_issues` with project filter to get all epics (parent issues without a parentId)

### 2. Fetch All Epics

For each epic, fetch via `get_issue`. Build a list:
```
Epics to expand:
1. SAP-11: Test Infrastructure & Contracts
2. SAP-12: Audio Capture
3. SAP-13: Smart Chunker
...
```

### 3. Draft All Breakdowns

For each epic, draft its sub-issue breakdown. Present ALL plans together:

```
<plan>
## Epic 1: SAP-11 - Test Infrastructure & Contracts

Strategy: Foundation-First

| Sub-issue | Description | Dependencies |
|-----------|-------------|--------------|
| Create MockAudioSource | ... | — |
| Build audio fixtures | ... | — |

---

## Epic 2: SAP-12 - Audio Capture

Strategy: Vertical Slices

| Sub-issue | Description | Dependencies |
|-----------|-------------|--------------|
| Implement AudioSource protocol | ... | SAP-11 |
| Create SystemAudioCapture | ... | SAP-11 |

...
</plan>
```

### 4. Single Approval

Wait for user to approve ALL breakdowns before creating any sub-issues.

### 5. Create All Sub-issues

Once approved, create sub-issues for all epics. Report summary:

```
## Batch Expansion Complete

| Epic | Sub-issues Created |
|------|-------------------|
| SAP-11 | SAP-17, SAP-18, SAP-19, SAP-20 |
| SAP-12 | SAP-21, SAP-22, SAP-23 |
| SAP-13 | SAP-24, SAP-25, SAP-26 |
```

---

## Workflow (Single Epic)

Follow these steps to complete the task, make a todo list and think carefully:

### 1. Research Context (Scoped)

**Read these files:**
- Epic issue description (from Linear via `get_issue`)
- `plans/{product}/modules/{module}/interfaces.md` — sub-issue contracts
- `plans/{product}/modules/{module}/design.md` — module design for context

**Do NOT read:**
- Other epic descriptions
- Parent-level interfaces.md (epic already incorporates this)
- Other module designs

The module `interfaces.md` defines contracts between sub-issues — use these to ensure sub-issues can integrate without coordination overhead.

### 2. Analyze the parent epic
- Use the Linear MCP `get_issue` tool to fetch the epic details:
  - issueId: "{issue-id}"
- Extract scope, intent, components, acceptance criteria
- Identify files and technical areas mentioned

**If Linear MCP is unavailable:**
- Ask user to paste the issue content
- Or read from local documentation in `plans/` directory

### 3. Load conventions
- Read `_templates/ISSUE_TEMPLATE.md` for sub-issue structure
- Reference `plans/{product}/modules/{module}/interfaces.md` for integration contracts

### 4. Choose breakdown strategy (see framework below)
- Identify which strategy fits: Vertical Slices, Foundation-First, or Experiment→Formalize
- Apply the strategy requirements—especially: if Foundation-First, include tests for all usage tickets
- Validate every sub-issue leaves the system working and shippable
- **Golden Rule**: After each sub-issue, ask "Could I ship this?" If not, adjust the plan.

### 5. Draft a breakdown plan
- Identify major *workstreams* (areas of concern — component, service, data, etc.)
- For each workstream, list numbered tasks
- Capture **dependencies** as edges: `component-1 → service-2`
- Validate that each task honors the Working State Principle
- State which breakdown strategy you're using and why
- Present the plan in `<plan>` tags:

**Vertical Slices example** (feature-by-feature, extraction last):
```
Strategy: Vertical Slices — UI feature, extract pattern after usage exists

workstream:feature
  1  Add entity links to Agents table      # delivers working feature
  2  Add entity links to Tasks table       # reuses pattern from #1

workstream:refactor
  1  Extract EntityLink component          # blocked-by feature-1, feature-2
```

**Foundation-First example** (shared component with tests upfront):
```
Strategy: Foundation-First — 2+ features need same component, tests included

workstream:foundation
  1  Create EntityLink + tests for Agents/Tasks usage  # tests prove design

workstream:feature
  1  Add entity links to Agents table      # blocked-by foundation-1
  2  Add entity links to Tasks table       # blocked-by foundation-1
```

**Wait for user approval before creating sub-issues.**

### 6. Create sub-issues
For every task in the approved plan:
- **Title**: Action-oriented, starting with a verb (Create, Add, Update, Fix, Remove)
- **Body**: Follow `_templates/ISSUE_TEMPLATE.md` structure:
  - Summary (1-2 sentences)
  - Requirements (must have / nice to have)
  - Implementation approach
  - Interface contracts (from module interfaces.md — what this sub-issue implements/consumes)
  - Files to modify
  - Acceptance criteria
  - Dependencies (which sub-issues must complete first)

**Execution readiness:** Each sub-issue should be clear enough to run `/eng:do` directly without additional planning.

### 7. Submit to Linear
- Use the Linear MCP `create_issue` tool for each sub-issue:
  - title: "{title}"
  - description: "{body}"
  - teamId: (same as parent)
  - parentId: "{parent-issue-id}"
  - labelIds: ["{labels}"]
- The parentId links each sub-issue to the epic
- Apply appropriate labels (e.g., "sub-issue")
- Add sub-issues to the Linear Project if applicable

**If Linear MCP is unavailable:**
- Save all sub-issue content to local files
- Provide markdown for manual creation in Linear

- Report created sub-issue URLs back to the user

### 8. Document on the epic
- Use the Linear MCP `update_issue` tool to add the breakdown summary to the parent epic description
- Or use `create_comment` tool to add a comment on the parent epic
- Include the summary table and dependency graph (see Output Format below)
- This creates a permanent record of the breakdown directly on the epic

---

## Independence Principles

Before creating sub-issues, evaluate:
- **Parallel Development**: Can developers work on multiple sub-issues simultaneously?
- **Independent Merging**: Can each sub-issue be merged without waiting for others?
- **Immediate Value**: Does each sub-issue provide value on its own?

**Prefer these patterns:**
1. **Vertical Slices**: Each sub-issue = complete mini-feature
2. **Progressive Enhancement**: Basic version → enhanced versions
3. **Interface + Implementations**: Define contracts in first feature that uses them

**Avoid these anti-patterns:**
- **The Chain**: Each sub-issue requires the previous one to even start
- **The Big Bang**: Everything integrates in final sub-issue
- **The Arbitrary Split**: Dividing by lines of code rather than functionality

---

## Anti-Micro-Decomposition Rules

**These rules prevent over-decomposition that creates coordination overhead without proportional value.**

### Minimum Size Rule

Each sub-issue should represent **at least 4 hours of meaningful work**. If a task takes less than half a day, it's probably too granular.

❌ Bad: "Implement MockQueryFormulator" (30 lines, 1 hour)
✅ Good: "Implement mock classes for all interfaces" (150 lines, 4-6 hours)

### Cohesion Rule

**Methods on the same class = ONE issue** unless the class is unusually complex (500+ lines) or methods represent distinct user-facing features.

❌ Bad breakdown of a Synthesizer class:
```
- Implement model selection logic      ← same class
- Design prompt template               ← same class
- Implement source extraction          ← same class
- Create output builder                ← same class
- Integrate API call                   ← same class
```

✅ Good breakdown:
```
- Implement ContextSynthesizer         ← the whole class
- Add unit tests for ContextSynthesizer
```

### Same-File Rule

If multiple sub-issues will primarily modify the **same file**, they should usually be ONE issue. Multiple PRs touching the same file create merge conflicts and review churn.

❌ Bad: 4 issues all modifying `mocks.py`
✅ Good: 1 issue for all mock implementations in `mocks.py`

### Coordination Cost Check

Before finalizing, count:
- **N** = number of sub-issues
- **F** = number of unique files touched

If N > F × 2, you're probably over-decomposed. Each sub-issue should touch at least 2-3 files on average.

### Quick Sanity Check

For each sub-issue, ask:
1. "Is this at least 4 hours of work?" → If no, combine with related work
2. "Does this touch files that another sub-issue touches?" → If yes, consider combining
3. "Is this just one method/function on a larger class?" → If yes, combine into class implementation

---

## Important Semantics

- A **workstream** is a logical lane, *not necessarily independent*
- Dependencies must form a **directed-acyclic graph (DAG)**—avoid cycles
- Prefer the smallest task that still **builds & tests in isolation**, even if full runtime integration waits on another issue
- Target 1-3 days of work per sub-issue; split larger tasks

---

## Output Format

After creating sub-issues, post this summary as a **comment on the epic** and display it to the user:

```
## Created Sub-issues for [Epic Title]

**Strategy**: [Vertical Slices | Foundation-First | Experiment→Formalize]

| ID | Title | Dependencies | Workstream |
|----|-------|--------------|------------|
| #124 | Add entity links to Agents table | — | feature |
| #125 | Add entity links to Tasks table | #124 | feature |
| #126 | Extract EntityLink component | #124, #125 | refactor |

Dependency graph:
#124 → #125 → #126
```

---

## Breakdown Strategy Framework

Choose the right strategy based on work type. The goal: every sub-issue is testable and delivers value.

### Strategy 1: Vertical Slices (Default)

**Use for**: User-facing features, UI work, most frontend changes

Build each feature end-to-end. Extract patterns only when a second use case needs them.

```
├── Add entity links to Agents table (working feature)
├── Add entity links to Tasks table (reuses pattern)
└── Extract EntityLink component (refactor, if needed)
```

### Strategy 2: Foundation-First (When Justified)

**Use for**: Shared component needed by 2+ features **in the same epic**, database migrations, backend services with clear contracts

Build foundation first, BUT include tests exercising all planned use cases.

```
├── Create EntityLink foundation + tests for Agents/Tasks
├── Add entity links to Agents table
└── Add entity links to Tasks table
```

**Requirements** (non-negotiable):
- Foundation ticket MUST include tests for ALL sibling usage tickets
- All usage tickets MUST be in the same epic
- If you can't write tests for upcoming use cases, use Vertical Slices instead

### Strategy 3: Experiment → Formalize (Uncertain Domains)

**Use for**: Exploratory work, LLM integrations, uncertain requirements

Build a working spike inline, then formalize in a follow-up ticket.

```
├── Spike: inline LLM integration (proves concept)
├── Formalize: extract LLM service
└── Add suggestions to second page
```

### Quick Reference

| Situation | Strategy | Key Requirement |
|-----------|----------|-----------------|
| User-facing feature | Vertical Slices | Each ticket delivers visible change |
| Shared component (2+ uses in same epic) | Foundation-First | Tests for all usage tickets |
| Shared component for "future" | Vertical Slices | Build inline, extract later |
| Database migration | Foundation-First | Migration + verification |
| Uncertain/exploratory | Experiment→Formalize | Working spike, then extract |

### Red Flags

- "Create X" then "Use X" with no tests proving X works for the use case
- Foundation in one epic, usage in a different epic
- "Wire everything together" as final ticket
- Can't write tests that exercise real use cases
- **Micro-decomposition smells:**
  - Multiple sub-issues for methods on the same class
  - Sub-issues that take < 4 hours each
  - 3+ sub-issues all touching the same file
  - Sub-issue titles that are just function/method names
  - More sub-issues than unique files touched
