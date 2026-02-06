---
description: Create a detailed implementation plan for a Linear issue
argument-hint: <issue-id>
---

# Create Implementation Plan

Generate a detailed implementation plan for a Linear issue (epic or sub-issue). The plan is written directly to the Linear issue — no local files.

<input>
$ARGUMENTS
</input>

**Example usage:**
```bash
/eng:plan:new SAP-123
/eng:plan:new https://linear.app/sapiom/issue/SAP-123
```

---

## When to Use This Command

- **Complex sub-issues** that need detailed breakdown before execution
- **Small/medium epics** being executed directly (without sub-issue breakdown)
- **Uncertain work** where you want to think through implementation first

**Skip this command when:**
- Sub-issue is straightforward (just run `/eng:do` directly)
- Epic should be broken into sub-issues first (`/eng:issue:expand`)

---

## Workflow

### 1. Fetch Issue Context

Use Linear MCP `get_issue` to retrieve:
- Issue title, description, acceptance criteria
- Parent issue (epic) context if this is a sub-issue
- Project context

### 2. Locate Design Documents

From the issue description, find relevant paths:

**For epics:**
```
READS:
├── Issue description (from Linear)
├── plans/{product}/modules/{module}/design.md
├── plans/{product}/interfaces.md (product-level)
└── Codebase (for implementation patterns)
```

**For sub-issues:**
```
READS:
├── Issue description (from Linear)
├── plans/{product}/modules/{module}/interfaces.md (module-level)
├── plans/{product}/modules/{module}/design.md (for context)
└── Codebase (for implementation patterns)
```

### 3. Research Codebase

Based on the issue:
- Use Glob/Grep to find relevant files
- Read similar implementations for patterns
- Identify test conventions
- Note dependencies

### 4. Draft the Plan

Create a detailed plan with granular tasks:

```markdown
---

## Implementation Plan

### Goal
[One sentence: what we're delivering]

### Approach
[Brief description of implementation strategy]

---

## Tasks

### Task 1: {Description}

**Files:**
- `path/to/file.ts` - {what changes}
- `path/to/test.ts` - {test coverage}

**Steps:**
1. Write failing test
   ```python
   # test code
   ```

2. Implement
   ```python
   # implementation code
   ```

3. Verify: `pytest path/to/test.py`

---

### Task 2: {Description}

{Same structure...}

---

## Testing Strategy

- Unit tests: {coverage}
- Integration tests: {coverage}
- Manual verification: {steps}

---

## Risks

| Risk | Mitigation |
|------|------------|
| {Risk} | {How to handle} |

---

## Open Questions

- [ ] {Any remaining questions}
```

### 5. Present Plan for Review

Present the plan and ask:

```markdown
I've drafted an implementation plan with {N} tasks.

**Summary:**
- Task 1: {description}
- Task 2: {description}
- ...

**Estimated scope:** {X} files, {Y} tests

Please review:
A. Plan looks good - update the issue
B. Adjust scope (specify what)
C. More detail needed (specify which tasks)
D. Different approach needed
```

**Wait for approval before updating the issue.**

### 6. Update Linear Issue

Once approved, use Linear MCP to update the issue:

```
update_issue:
  id: "{issue-id}"
  description: "{original description + plan}"
```

The plan is appended to the existing description, keeping the original context.

### 7. Report Back

```markdown
**Plan added to issue**

**Issue:** {url}
**Tasks:** {N}

**Next:** Run `/eng:do {issue-id}` to execute.
```

---

## Context Scoping

**This command reads:**
- Linear issue description
- Relevant interfaces.md (module-level for sub-issues, product-level for epics)
- Relevant design.md
- Codebase (for patterns)

**This command does NOT read:**
- Other issues
- Other modules
- Full project documentation

---

## Output

| Output | Location |
|--------|----------|
| Implementation plan | Linear issue (appended to description) |

**No local files created.** Linear is the source of truth.

---

## Plan Principles

- **Granular tasks:** Each task = one focused action (15-60 min)
- **Test-driven:** Write test → implement → verify
- **Explicit paths:** Include exact file paths
- **Complete code:** Show actual code samples, not pseudocode
- **Specific commands:** Include commands with expected outputs

---

## Quality Checklist

Before updating the issue:
- [ ] Each task is independently completable
- [ ] Test strategy covers acceptance criteria
- [ ] File paths are specific
- [ ] Code samples are realistic
- [ ] No gaps between tasks
