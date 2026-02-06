---
description: Create a Linear issue with intelligent context detection (parent vs leaf)
argument-hint: [project-or-description] [--parent ISSUE-ID]
---

# Create Linear Issue

Create a new Linear issue with intelligent context detection. This command guides you through determining whether the issue should be a parent (epic-style) or leaf issue based on your needs.

<input>
$ARGUMENTS
</input>

**Example usage:**
```bash
/eng:issue:new                                    # Fully interactive
/eng:issue:new "V0 Launch" fix user auth bug      # Under a project
/eng:issue:new --parent 123 add validation        # As child of existing issue
/eng:issue:new implement caching layer            # From description
```

---

## Workflow

Follow these steps. Create a todo list and think carefully:

### 1. Parse Arguments

Analyze `$ARGUMENTS` to determine context:

**If empty:** Run fully interactive mode (Step 2)

**If contains project reference:** (quoted string that matches a project name)
- Extract project name/URL as context
- Remaining text is the issue description

**If contains `--parent` flag:**
- Extract parent issue number (e.g., 123)
- This will be created as a child issue
- Remaining text is the issue description

**If just description:** Use description to draft issue, ask about context

### 2. Gather Context (Interactive Mode)

If running interactively or context is unclear, ask these questions **one at a time**:

**Question 1: Project Context**
> Is this issue part of an existing Linear Project?
> - Yes → Which project? (list recent projects or ask for name/URL)
> - No → This will be a standalone issue

**Question 2: Parent Context**
> Should this be a child of an existing issue?
> - Yes → Which issue? (ask for issue number like 123)
> - No → This will be a top-level issue

**Question 3: Issue Scope**
> Will this issue need to be broken down into sub-issues later?
> - Yes → Structure as parent (epic-style) with deliverables outline
> - No → Structure as leaf issue with implementation details
> - Not sure → Start as leaf, can expand later with `/eng:issue:expand`

### 3. Research Repository

- Read `eng/_templates/ISSUE_TEMPLATE.md` for the expected structure
- Read `eng/_templates/CLAUDE.md` for hierarchy context
- If a project was specified, fetch project details to understand scope
- If a parent was specified, fetch parent issue to understand context

### 4. Draft the Issue

Based on gathered context, draft the issue content:

**For leaf issues (most common):**
```markdown
## Summary
[1-2 sentences explaining what this issue delivers]

## Requirements

### Must Have
- [ ] [Core requirement 1]
- [ ] [Core requirement 2]

### Nice to Have
- [ ] [Optional enhancement]

## Implementation

### Approach
[Brief description of how to implement]

### Files to Modify
- `path/to/file.ts` - [What changes]

## Acceptance Criteria
- [ ] [Specific testable outcome]
- [ ] [Specific testable outcome]

## Testing
1. [Test step]
2. [Verify expected outcome]
```

**For parent issues (epic-style):**
```markdown
## Summary
[1-2 sentences explaining what this epic delivers]

## Deliverables
- [ ] [Major deliverable 1]
- [ ] [Major deliverable 2]
- [ ] [Major deliverable 3]

## Approach
[High-level implementation strategy]

## Child Issues (to be created with /eng:issue:expand)
| Issue | Description |
|-------|-------------|
| [Title 1] | [What it delivers] |
| [Title 2] | [What it delivers] |

## Success Criteria
- [ ] [Measurable outcome]
- [ ] [Measurable outcome]
```

### 5. Present Plan

Present your draft in `<plan>` tags:

```
<plan>
**Issue Type:** [Leaf Issue | Parent Issue (Epic)]
**Project:** [Project name or "Standalone"]
**Parent:** [Parent issue number or "None"]

**Title:** [Action-oriented title starting with verb]

**Content:**
[Full issue content from Step 4]
</plan>
```

**Wait for user approval before creating the issue.**

### 6. Create in Linear

Once approved:

1. **Create the issue:**
   - Use the Linear MCP `create_issue` tool:
     - title: "{title}"
     - description: "{body}"
     - teamId: (ask user if not known)
     - labelIds: ["{labels}"]
   - If a project was specified, set the projectId
   - If a parent was specified, set the parentId to link as sub-issue

   **If Linear MCP is unavailable:**
   - Save the issue content to a local file
   - Provide the markdown for manual creation in Linear

2. **Apply labels:**
   - Include labels in the create_issue call
   - Common labels: "epic", "enhancement", "bug", "refactor"

3. **Report back:**
   - Return the created issue URL
   - Summarize: title, project, parent (if any), and next steps

---

## Title Guidelines

**Good titles (action-oriented):**
- "Add user authentication middleware"
- "Fix pagination bug in activity table"
- "Create EntityLink component for clickable references"
- "Update API rate limiting configuration"
- "Remove deprecated billing endpoints"

**Bad titles (vague or noun-based):**
- "Authentication"
- "Bug fix"
- "EntityLink"
- "Rate limiting"
- "Billing cleanup"

---

## Key Principle

**Don't force users to decide epic vs task upfront.**

Most issues start as leaf issues. If scope grows, use `/eng:issue:expand` to add children later. Only create as parent (epic-style) if the user explicitly knows they'll need sub-issues.

When in doubt, create a leaf issue. It's easier to expand later than to restructure.
