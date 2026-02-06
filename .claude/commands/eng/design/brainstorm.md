---
description: Interactive design session producing a design document
argument-hint: [topic | project-name]
---

# Design Brainstorming

Turn ideas into fully formed designs through collaborative dialogue. Produces a structured design document.

<input>
$ARGUMENTS
</input>

**Example usage:**
```bash
/eng:design:brainstorm                                    # Fully interactive
/eng:design:brainstorm "user authentication flow"
/eng:design:brainstorm cognitive-overlay                  # Use existing project
/eng:design:brainstorm _planning/auth-requirements.md     # Start from requirements doc
/eng:design:brainstorm plans/proj/modules/audio/stub.md   # From decomposition stub
```

---

## The Process

### 1. Understand Context

Before asking questions, examine the current state:
- Check relevant files, docs, recent commits
- If a file path was provided, read and summarize it
- If a Notion page was provided, fetch it for context

**If input is a stub from `/eng:design:decompose`:**
- Read the stub file (`stub.md`) for scope, interface requirements, and constraints
- Read `interfaces.md` from the project root (two directories up: `../../interfaces.md`)
- Read the parent design (`../../design.md`) for architectural context
- The brainstorm session should respect the defined interfaces and scope
- Save the resulting design as `design.md` in the same module directory as the stub

### 2. Refine the Idea (One Question at a Time)

Ask clarifying questions to understand:
- **Purpose:** What problem does this solve? Who benefits?
- **Constraints:** What must it integrate with? What can't change?
- **Success criteria:** How will we know it works?

**Rules:**
- **One question per message** — don't overwhelm
- **Prefer multiple choice** — easier to answer, faster iteration
- **Open-ended is fine** — when exploring unknowns
- Break complex topics into multiple questions

### 3. Explore Approaches

Once you understand the problem, propose 2-3 approaches:

```markdown
## Approaches

### A) [Name] (Recommended)
[Description]
- **Pros:** [benefits]
- **Cons:** [drawbacks]
- **Why recommended:** [reasoning]

### B) [Name]
[Description]
- **Pros:** [benefits]
- **Cons:** [drawbacks]

### C) [Name]
[Description]
- **Pros:** [benefits]
- **Cons:** [drawbacks]
```

**Lead with your recommendation and explain why.**

Wait for user to choose direction before continuing.

### 4. Present Design Incrementally

Once direction is chosen, present the design in sections:

- **200-300 words per section**
- **Ask after each:** "Does this look right so far?"
- **Be ready to go back** if something doesn't make sense

Cover these areas (as relevant):
1. Overview & goals
2. Architecture / structure
3. Components / modules
4. Data flow / state management
5. Error handling
6. Testing approach
7. Open questions / future considerations

### 5. Save Design Document

After the design is validated:

1. **Determine project name:**
   - If a project name was provided, use it
   - Otherwise, derive from topic (e.g., "user authentication flow" → `user-auth`)
   - Ask user to confirm if unclear

2. **Structure the document:**
   ```markdown
   # [Design Title]

   ## Problem Statement
   [What problem this solves]

   ## Goals
   - [Goal 1]
   - [Goal 2]

   ## Approach
   [Chosen approach and why]

   ## Design

   ### [Section 1]
   [Content]

   ### [Section 2]
   [Content]

   ## Open Questions
   - [Question 1]
   - [Question 2]

   ## References
   - [Related docs, issues, etc.]
   ```

3. **Save to plans directory:**

   **If brainstorming a module (from a stub):**
   - Save as `design.md` in the same directory as the stub
   - Example: `plans/{project}/modules/{module}/design.md`

   **If brainstorming a new root design:**
   - Create directory if needed: `plans/{project-name}/`
   - Save as: `plans/{project-name}/design.md`

4. **Report back:**
   - Return file path
   - Summarize what was created
   - Suggest next steps (e.g., `/eng:plan:new {project-name}` to create implementation plan)

---

## Key Principles

- **One question at a time** — Don't overwhelm with multiple questions
- **Multiple choice preferred** — Easier to answer than open-ended
- **YAGNI ruthlessly** — Remove unnecessary features from designs
- **Explore alternatives** — Always propose 2-3 approaches before settling
- **Incremental validation** — Present design in sections, validate each
- **Be flexible** — Go back and clarify when something doesn't make sense

---

## Integration with Other Commands

After design is complete, suggest:

| Next Step | Command | When |
|-----------|---------|------|
| Decompose into sub-projects | `/eng:design:decompose` | Design has multiple modules that could be parallel workstreams |
| Create implementation plan | `/eng:plan:new` | Ready to build (single-module design) |
| Create Linear issue | `/eng:issue:new` | Need to track work |
| Refine design | `/eng:design:refine` | Design needs iteration |

**Signs you should decompose first:**
- Design has 4+ distinct components with clear boundaries
- Different parts could use different tech stacks
- You'd want to work on parts in parallel across sessions
- The plan would be 500+ lines
