---
description: Execute a Linear issue with smart plan detection and structured workflow
argument-hint: <issue-id-or-url>
---

# Execute Linear Issue

Execute a Linear issue through a structured workflow. Automatically detects and follows implementation plans when available, otherwise implements directly with research and code review.

<input>
$ARGUMENTS
</input>

**Example usage:**
```bash
/eng:do SAP-123
/eng:do https://linear.app/sapiom/issue/SAP-123
```

---

## Phase 1: Fetch & Detect

### 1.1 Fetch Issue

Use Linear MCP `get_issue` tool with the identifier:
- Extract: title, description, acceptance criteria, `gitBranchName`
- Note parent issue (epic) context if exists
- Parse issue identifier (e.g., `SAP-123`) for plan lookup

```
mcp__linear-server__get_issue(id: "SAP-123")
```

**Important:** Use the `gitBranchName` field from the Linear issue for your branch name. This ensures the branch is automatically linked to the Linear issue.

### 1.2 Check for Plan

Look for `plans/{issue-key}-plan.md`:

**If plan found:**
```markdown
📋 **Found implementation plan:** `plans/SAP-123-plan.md`

Tasks in plan:
1. [Task 1 summary]
2. [Task 2 summary]
...

How would you like to proceed?

A. Execute the plan (recommended)

B. View the plan first

C. Ignore plan, implement directly

D. Refine plan first (`/eng:plan:refine`)
```

**If no plan found:**
```markdown
📝 **No implementation plan found.**

How would you like to proceed?

A. Implement directly (recommended for straightforward issues)

B. Create plan first (`/eng:plan:new`)
```

**Wait for user choice before continuing.**

---

## Phase 2: Set Up Workspace

### 2.1 Create Git Worktree

Use the `gitBranchName` from the Linear issue to ensure automatic linking:

```bash
# Use the gitBranchName from Linear issue
BRANCH_NAME={gitBranchName from Linear issue}

# Create worktree
git worktree add .trees/$BRANCH_NAME -b $BRANCH_NAME

# Change to worktree
cd .trees/$BRANCH_NAME
```

Report: "Created worktree at `.trees/{branch-name}/` (linked to Linear issue)"

### 2.2 Update Linear Issue Status

Update the issue status to indicate work has started:
```
mcp__linear-server__update_issue(id: "SAP-123", state: "In Progress")
```

Add a comment to track progress:
```
mcp__linear-server__create_comment(issueId: "SAP-123", body: "🚧 Starting implementation")
```

---

## Phase 3: Execute

### Path A: Plan-Driven Execution

If following a plan:

1. **Load the plan** and create TodoWrite items for each task

2. **For each task:**
   - Mark task as `in_progress`
   - Execute the steps exactly as written
   - Run tests after implementation steps
   - Commit when task specifies
   - Mark task as `completed`

3. **Handle deviations:**
   - If a step doesn't work as written, pause and report
   - Ask: "Plan step didn't work as expected. Adapt and continue? [Y/n]"

### Path B: Direct Implementation

If implementing without plan:

1. **Research:**
   - Deploy `Explore` agent to understand relevant code
   - Identify files to modify, existing patterns, test conventions

2. **Clarify (if needed):**
   - Ask questions for ambiguous requirements
   - Format: numbered questions with lettered options and recommendation
   - Skip if requirements are crystal clear

3. **Implement:**
   - Follow project coding standards
   - Write tests alongside implementation
   - Run tests to verify

### Testing Guidelines

> **⚠️ CRITICAL: Vitest Process Management**
>
> Vitest workers can orphan and accumulate if tests are interrupted abnormally.
>
> **Commands:**
> ```bash
> pnpm backend:test     # Backend (Jest) - always safe
> pnpm frontend:test    # Frontend (Vitest) - limited to 4 threads
> ```
>
> **Rules:**
> - **NEVER** pipe test output to `head` or `tail` (terminates parent, orphans workers)
> - **NEVER** use `vitest` directly or `test:watch`
> - **LET TESTS COMPLETE** - don't interrupt unless necessary
> - **IF STUCK**: `pkill -f 'node.*vitest'`
>
> **Good:**
> ```bash
> pnpm frontend:test              # Let it complete
> pnpm frontend:test 2>&1         # Redirect stderr is fine
> ```
>
> **Bad:**
> ```bash
> pnpm frontend:test | head -50   # ❌ Orphans workers
> pnpm frontend:test | tail -20   # ❌ Same problem
> ```

---

## Phase 4: Code Review

1. **Self-review changes:**
   - Review all files changed
   - Check for issues, bugs, or improvements

2. **Present findings:**
   - Summarize review feedback
   - List issues found (if any)

3. **Address feedback:**
   - Fix issues identified
   - Re-run tests
   - Confirm all items resolved

---

## Phase 5: Complete

### 5.1 Create Commit

If changes uncommitted:
```bash
git add -A
git commit -m "feat(scope): description

Implements SAP-123

🤖 Generated with [Claude Code](https://claude.com/claude-code)

Co-Authored-By: Claude <noreply@anthropic.com>"
```

### 5.2 Push & Create PR

```bash
git push -u origin $BRANCH_NAME
```

Create PR with `gh pr create`:
- Title from Linear issue
- Body includes Linear issue reference and summary
- Include Linear issue URL for cross-reference

```bash
gh pr create --title "feat: {issue title}" --body "$(cat <<'EOF'
## Summary
{Brief description of what was implemented}

## Linear Issue
{Linear issue URL}

## Changes
- {Change 1}
- {Change 2}

## Test Plan
- {How it was tested}

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

### 5.3 Update Linear Issue

Add a comment with implementation summary and PR link:
```
mcp__linear-server__create_comment(issueId: "SAP-123", body: "
## Implementation Complete

**Branch:** `{branch-name}`
**PR:** {github-pr-url}

### Changes
- {summary of what was done}

### Files Modified
- `path/to/file.ts`
- ...

### Tests
- {what was tested}
")
```

Update issue with PR link (as an attachment):
```
mcp__linear-server__update_issue(id: "SAP-123", state: "In Review", links: [{"url": "{github-pr-url}", "title": "GitHub PR"}])
```

### 5.4 Return Structured Output

```xml
<work_output>
  <issue>SAP-123</issue>
  <title>{Issue title}</title>
  <plan>{plans/SAP-123-plan.md | none}</plan>
  <worktree>.trees/{branch-name}</worktree>
  <branch>{branch-name}</branch>
  <pr>{https://github.com/org/repo/pull/456}</pr>
  <linear_url>{https://linear.app/sapiom/issue/SAP-123}</linear_url>
  <summary>{What was implemented}</summary>
  <files_changed>
    - path/to/file1.ts
    - path/to/file2.ts
  </files_changed>
  <tests>{What was tested}</tests>
  <follow_ups>
    - {Any discovered work or TODOs}
  </follow_ups>
</work_output>
```

---

## Error Handling

| Error | Action |
|-------|--------|
| Issue not found | Report error, suggest checking identifier |
| Plan step fails | Pause, report, ask whether to adapt or abort |
| Tests fail | Report failures, ask whether to fix or pause |
| Review finds critical issues | Fix before completing |
| PR creation fails | Report error, provide manual command |

---

## Key Principles

- **Smart defaults** — Plan-driven when plan exists, adaptive when not
- **Explicit control** — Always ask before major decisions
- **Worktree isolation** — Keep work separate from main branch for parallel development
- **Linear-linked branches** — Use `gitBranchName` for automatic issue linking
- **Status tracking** — Linear issue stays in sync via status updates and comments
- **GitHub PRs** — Final deliverable is a GitHub PR linked back to Linear
- **Structured output** — Enable downstream automation

---

## Integration with Other Commands

| Scenario | Command |
|----------|---------|
| Need a plan first | `/eng:plan:new SAP-123` |
| Plan needs refinement | `/eng:plan:refine SAP-123` |
| Issue needs breakdown | `/eng:issue:expand SAP-123` |
| Design needed first | `/eng:design:brainstorm` |
