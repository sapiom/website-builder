---
description: Iteratively refine an existing implementation plan for clarity and completeness
argument-hint: [plan-path-or-issue-id]
---

# Refine Implementation Plan

Analyze and iteratively refine implementation plans to ensure they are actionable, complete, and ready for execution. This command performs comprehensive analysis, identifies issues, applies fixes, and re-validates until the plan is execution-ready.

<input>
$ARGUMENTS
</input>

**Example usage:**
```bash
/eng:plan:refine                                 # Most recent plan
/eng:plan:refine .claude/plans/123-plan.md
/eng:plan:refine 123                             # Find plan for issue
```

---

## Phase 1: Load the Plan

### Find the Plan File

**If no argument provided:**
- List files in `.claude/plans/`
- Use most recently modified plan
- Confirm with user: "Found `.claude/plans/123-plan.md` - refine this one?"

**If issue number provided (e.g., 123):**
- Look for `.claude/plans/123-plan.md`
- If not found, ask user for path

**If path provided:**
- Load the specified file

---

## Phase 2: Initial Analysis

**CRITICAL: All findings must be presented as numbered lists with lettered options.**

Perform comprehensive analysis checking for:

### Task Quality Issues

- **Vague steps:** "Update the file" without specifics
- **Missing code samples:** Steps that need code but don't show it
- **Unclear file paths:** Relative paths or "the relevant file"
- **Missing test steps:** Implementation without corresponding tests
- **Incomplete commands:** Commands without expected outputs
- **Large tasks:** Tasks that should be split (>15 min scope)
- **Missing commits:** Tasks that don't end with a commit point

### Plan Structure Issues

- **Missing goal:** No clear statement of what we're delivering
- **No architecture overview:** Missing context for approach
- **Unclear dependencies:** Tasks that depend on others but don't say so
- **Missing testing strategy:** No verification approach
- **No risk assessment:** Potential issues not documented

### Actionability Issues

- **Assumes knowledge:** References patterns/files without explaining
- **Missing context:** Steps that require codebase research to understand
- **Incomplete acceptance criteria:** Can't verify when done
- **Unclear order:** Tasks that might need reordering

---

## Phase 3: Present Findings

Format findings by severity:

```markdown
### 🔴 CRITICAL ISSUES (Blocks execution)

1. [Title] - Task X
   - Problem: [Specific description]
   - Impact: Why this blocks execution
   - Proposed Fix: [Specific change]

### 🟠 HIGH PRIORITY (Affects quality)

2. [Issue...]

### 🟡 MEDIUM PRIORITY (Clarifications needed)

3. [Issue...]

### 🟢 LOW PRIORITY (Nice to have)

4. [Issue...]

### 📊 Analysis Summary
- Total issues found: X
- Critical: X, High: X, Medium: X, Low: X
- Plan completeness: X%
- Execution readiness: [Ready/Needs work/Blocked]
```

---

## Phase 4: Refinement Confirmation

After presenting findings, ask:

```markdown
I've identified [X critical, Y high, Z medium, W low] issues in the plan.

Please choose how to proceed:

A. Fix all critical issues only (minimum for execution) - X issues

B. Fix critical + high priority (recommended) - Y issues

C. Fix all issues (most thorough) - Z issues

D. Fix specific issues by number (specify which)

E. Skip and proceed as-is (not recommended if critical issues exist)

Please respond with your choice (A-E) or list specific issue numbers.
```

---

## Phase 5: Apply Changes

Once user confirms which issues to fix:

1. Use Edit tool to update the plan file
2. Maintain original structure and formatting
3. Add clarifying details where needed
4. Track what was changed

After changes, show:

```markdown
### Changes Applied

1. [Issue #X]: [What was changed]
2. [Issue #Y]: [What was changed]
```

---

## Phase 6: Re-Analysis

After changes are applied, automatically re-analyze:

```markdown
### Re-Analysis in Progress

Checking for:
- New inconsistencies introduced by changes
- Remaining unresolved issues
- Task dependencies affected by modifications
- Overall plan coherence
```

---

## Phase 7: Iteration Check

```markdown
### Re-Analysis Results

#### ✅ Resolved Issues
1. [Issue...]

#### ⚠️ New Issues Found
1. [Issue...] (if any)

#### 🔄 Remaining Issues
1. [Issue...] (if any)

The plan is now [X]% ready for execution.

**Next steps - choose one:**

A. Continue refining (address remaining/new issues)

B. Plan is ready for execution

C. Export analysis for review

D. Start fresh analysis from beginning

Please respond with your choice (A-D).
```

---

## Phase 8: Final Readiness Check

When user indicates plan is ready (option B):

```markdown
### Final Plan Validation

✅ **Ready for Execution:**
- Clear goal and architecture
- All critical issues resolved
- Tasks are granular (2-15 min each)
- Code samples included where needed
- Test steps for each behavior change
- Commit points after each task
- Commands include expected outputs

⚠️ **Remaining Considerations:**
1. [Any medium/low issues still present]
2. [Areas that may need adjustment during execution]

📋 **Plan Completeness Score: [X]/10**

Breakdown:
- Task granularity: [score]/10
- Code sample completeness: [score]/10
- Test coverage: [score]/10
- Command specificity: [score]/10
- Risk documentation: [score]/10

📋 **Recommended Next Steps:**

1. Run `/eng:do {issue-number}` to execute the plan
2. Or share plan for team review first

**Is the plan ready for execution? (yes/no)**
```

---

## Key Principles

- **Iterative improvement** — Don't start over unless fundamentally wrong
- **Preserve structure** — Fix issues without reorganizing unnecessarily
- **Confirm all changes** — Never assume, always get approval
- **Focus on actionability** — Can someone execute this without asking questions?
- **Re-analyze after changes** — Catch cascading issues

---

## When to Use This Command

✅ **Good use cases:**
- Plan feels incomplete before execution
- Returned to a plan after time away
- Plan generated questions during review
- Before handing plan to another developer

❌ **Not ideal for:**
- Creating a new plan (use `/eng:plan:new`)
- Fundamentally wrong approach (start over)
- Simple typo fixes (just edit directly)
