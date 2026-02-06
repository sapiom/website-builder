---
description: Create a Linear project from planning documents
argument-hint: [path-to-design-doc]
---

You are an AI assistant tasked with creating well-structured Linear Projects from design documents. Your goal is to synthesize technical designs into a clear, comprehensive Linear Project that both technical and non-technical stakeholders can understand.

You will receive either:
- A path to a module design document (e.g., `plans/{product}/modules/{module}/design.md`)
- A path to a root design document (e.g., `plans/{product}/design.md`)

<input>
# $ARGUMENTS
</input>

---

## Your Goal

Create a **Linear Project** that:
1. **Communicates clearly to all stakeholders** — PMs, engineers, and business stakeholders understand the problem and why we're solving it
2. **Defines clear boundaries** — explicit scope (in/out) prevents creep
3. **Establishes measurable success** — concrete criteria for "done"
4. **Captures the epic breakdown thinking** — table, dependencies, and rationale

**Important:** This command creates the Linear Project only. Epic issues are created by `/eng:project:expand`.

**Critical:** The epic breakdown (table + dependencies + rationale) MUST be included in the Linear Project description. This is the "thinking" that `project:expand` relies on to create rich epics. Without it, the epic context is lost.

---

## Workflow

### 1. Research the Input

- Read the design document provided
- If it's a module design, also read:
  - `../../interfaces.md` (product-level interfaces)
  - `../../design.md` (parent design for context)
- Identify: problem, goals, scope, success criteria, epic breakdown

### 2. Translate Technical Details to Business Value

For each technical element, ask:
- **Why does this matter to users?**
- **What business outcome does this enable?**
- **How would a PM explain this?**

### 3. Draft the Project

Structure the Linear Project description:

```markdown
## Problem Statement

### Goal
[One sentence a PM could put in a roadmap]

### Current State
[What users experience today — pain points]

### Desired State
[What users will experience — benefits]

## Context

[Background, design references, links]

**Design document:** `{path to design.md}`
**Interfaces:** `{path to interfaces.md}` (if exists)

## Scope

### In Scope
- [Specific deliverable]

### Out of Scope
- [Explicit exclusion]

## Success Criteria

1. [Measurable outcome]
2. [Measurable outcome]

## Epics

| Epic | Description |
|------|-------------|
| [Name] | [What this epic delivers] |

### Epic Dependencies

```
Epic 1
├──► Epic 2 ──┐
│             ├──► Epic 4
└──► Epic 3 ──┘
```

### Breakdown Rationale

[Explain WHY this epic order makes sense. For example:]
- Why certain epics come first (e.g., TDD approach, foundation-first)
- Why some epics can run in parallel
- Key decisions that shaped the breakdown

## References

- [Design Document]({path})
- [Interface Contracts]({path})
```

### 4. Present the Plan

Present your draft in `<plan>` tags:
- Project name and one-line description
- Problem interpretation (business-friendly)
- Proposed scope boundaries
- Identified epics (names only — issues created later by project:expand)

**Wait for user approval before proceeding.**

### 5. Create the Linear Project

Once approved:

1. **Create the project using Linear MCP:**
   ```
   create_project:
     name: "{project-name}"
     team: (ask user if not known)
     summary: "{one-line description}"
     description: "{full markdown content}"
   ```

2. **Do NOT:**
   - Create epic issues (that's `project:expand`)
   - Save local project.md files (Linear is source of truth)

3. **Report back:**
   - Return the Linear Project URL
   - Suggest next step: `/eng:project:expand "{project-name}"`

---

## Writing Guidelines

### Problem Statements

**Good** (accessible):
> Users cannot click on agent or service names in the Activity page to view details. They must navigate away from the page to find this information, breaking their workflow.

**Bad** (too technical):
> The TransactionRow component renders agent and service as plain text nodes without onClick handlers or slideout store integration.

### Success Criteria

**Good** (verifiable):
> - Clicking an agent name in the Activity table opens its detail panel
> - Users can view agent details without leaving the Activity page

**Bad** (vague):
> - Slideout integration works correctly
> - User experience is improved

### Scope

**Good** (explicit boundaries):
> **In Scope**: Agent and Service clickability in Activity table
> **Out of Scope**: Transaction row click behavior (future project), URL deep-linking

**Bad** (ambiguous):
> We'll add some interactivity to the Activity page

---

## Context Scoping

**This command reads:**
- The design document provided
- Parent interfaces.md (if module design)
- Parent design.md (if module design)

**This command does NOT read:**
- Other module designs
- Other module stubs
- Codebase (not needed for project definition)

---

## Quality Checklist

Before creating the Linear Project, verify:
- [ ] Problem statement is business-friendly (not too technical)
- [ ] Scope boundaries are explicit (In/Out)
- [ ] Success criteria are measurable and testable
- [ ] **Epics table is complete** — each epic has name + description
- [ ] **Epic dependencies diagram is included** — shows execution order
- [ ] **Breakdown rationale explains the "why"** — TDD, foundation-first, etc.
- [ ] Design document paths are correct

**If the Epics section is missing, `project:expand` will not have the context to create rich epics.**

---

## Output

| Output | Location |
|--------|----------|
| Linear Project | Linear (with full epic breakdown in description) |

**No local files created.** Linear is the source of truth.

---

## Next Steps

After creating the project, suggest:
```
Project created: {url}

Next: Run `/eng:project:expand "{project-name}"` to create epic issues and module interfaces.
```
