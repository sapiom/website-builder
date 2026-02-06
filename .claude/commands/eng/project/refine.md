---
description: Iteratively refine a Linear project's scope, epics, and issue structure
argument-hint: <project-name-or-url> [prompt-or-document-path]
---

# Refine Project

Analyze and iteratively refine a Linear project's scope, epics, sub-issues, and dependency structure. This command consumes a prompt or document describing desired changes and adjusts the project accordingly.

<input>
$ARGUMENTS
</input>

**Example usage:**
```bash
/eng:project:refine "Audio Pipeline" "Add speaker diarization support"
/eng:project:refine "Audio Pipeline" plans/audio-pipeline/scope-update.md
/eng:project:refine https://linear.app/sapiom/project/abc123
```

---

## Phase 1: Load Project State

### 1.1 Fetch Linear Project

Use Linear MCP to get comprehensive project state:
- `get_project` with project name or URL
- `list_issues` with project filter to get all epics and issues
- For each epic, `get_issue` with `includeRelations: true` to get blocking relationships

Capture:
- Project description, scope, success criteria
- All epics (parent issues with no parent)
- All sub-issues (issues with parentId)
- Dependency graph (blocking/blocked-by relationships)

### 1.2 Load Change Request

**If second argument is a file path:**
- Use Read tool to load the document
- Extract scope changes, new features, deprecations

**If second argument is a prompt:**
- Parse the prompt for requested changes

**If no second argument:**
- Proceed to analysis mode (identify issues without specific change request)

### 1.3 Locate Related Documents

From project description, find design documents:
```
READS:
├── Linear Project (description, epics, issues)
├── plans/{product}/design.md (if exists)
├── plans/{product}/interfaces.md (product-level contracts)
└── plans/{product}/modules/*/interfaces.md (module contracts)

DOES NOT READ:
├── Implementation code (not needed for scope refinement)
├── Unrelated projects
```

---

## Phase 2: Project Structure Analysis

### Current State Assessment

**Project Scope:**
- What problem does the project solve?
- What are the success criteria?
- What's explicitly out of scope?

**Epic Inventory:**
| Epic | Status | Sub-issues | Dependencies | Concerns |
|------|--------|------------|--------------|----------|
| [Epic title] | [Status] | [Count] | [Blocked by X] | [Any issues] |

**Dependency Graph:**
```
Epic A (foundation)
├── blocks: Epic B, Epic C
└── blocked-by: none

Epic B
├── blocks: Epic D
└── blocked-by: Epic A
```

**Structural Issues (auto-detected):**
- Orphaned issues (no clear epic parent)
- Circular dependencies
- Epics with no sub-issues
- Stale issues (no updates, unclear status)
- Inconsistent labeling

### Interface Contract Analysis

**IMPORTANT:** If this project shares interfaces with other projects (e.g., frontend/backend API contracts), check for alignment issues.

**Look for:**
- `plans/{product}/interfaces.md` — shared contracts across modules
- `plans/{product}/modules/*/interfaces.md` — module-specific contracts

**Cross-Project Interface Check:**
| Interface | Defined In | Consumed By | Alignment |
|-----------|-----------|-------------|-----------|
| REST API `/api/*` | State & Server | Web UI | ✅ Match / ⚠️ Mismatch |
| SSE/WebSocket events | State & Server | Web UI | ✅ Match / ⚠️ Mismatch |
| Data models | interfaces.md | All modules | ✅ Match / ⚠️ Mismatch |

**Interface Mismatches Found:**
| Contract | Producer Says | Consumer Expects | Resolution |
|----------|--------------|------------------|------------|
| [Endpoint/Event] | [Producer spec] | [Consumer spec] | [Which to update] |

**If mismatches found:**
- Note which project owns the contract (producer)
- Note which projects need updates (consumers)
- Flag if changes require updates to OTHER projects not being refined

---

## Phase 3: Change Analysis

Compare current state against change request (if provided):

### 3.1 Scope Changes

**Additions:**
- New features/epics needed
- Expanded scope for existing epics
- New integration points

**Removals:**
- Features no longer needed
- Scope reduction
- Obsolete epics/issues

**Modifications:**
- Reframed goals
- Changed priorities
- Adjusted success criteria

### 3.2 Structural Changes

**New Epics Needed:**
| New Epic | Rationale | Estimated Size |
|----------|-----------|----------------|
| [Title] | [Why needed] | [S/M/L] |

**Epics to Archive:**
| Epic | Rationale |
|------|-----------|
| [Title] | [Why obsolete] |

**Issues to Reorganize:**
| Issue | Current Parent | Proposed Parent | Rationale |
|-------|---------------|-----------------|-----------|
| [Title] | [Epic A] | [Epic B] | [Why move] |

### 3.3 Dependency Changes

**New Dependencies:**
| From | To | Reason |
|------|----|----|
| [Epic] | [Epic] | [Why this order] |

**Dependencies to Remove:**
| From | To | Reason |
|------|----|----|
| [Epic] | [Epic] | [No longer needed] |

### 3.4 Interface Contract Changes

**IMPORTANT:** If implementation has drifted from interface specs, or if project changes require interface updates:

**Interface Updates Required:**
| File | Section | Current | Required Change | Affects |
|------|---------|---------|-----------------|---------|
| interfaces.md | [section] | [current spec] | [new spec] | [other projects] |

**Cross-Project Impact:**
If interface changes affect other projects, list them:
- Project A: needs update to [component] due to [interface change]
- Project B: needs update to [component] due to [interface change]

**Interface Documentation to Update:**
1. [ ] `plans/{product}/interfaces.md` — shared contracts
2. [ ] `plans/{product}/modules/{module}/interfaces.md` — module contracts
3. [ ] Linear project description references

---

## Phase 4: Present Findings

**CRITICAL: Present ALL findings as numbered lists with priority levels.**

```markdown
### 🔴 CRITICAL CHANGES (Blocks project progress)

1. [Change Title]
   - Current: [What exists now]
   - Proposed: [What should change]
   - Impact: [Why this is critical]
   - Affected: [Epics/issues impacted]

### 🟠 HIGH PRIORITY (Significantly improves structure)

2. [Change...]

### 🟡 MEDIUM PRIORITY (Clarifications/cleanup)

3. [Change...]

### 🟢 LOW PRIORITY (Nice to have)

4. [Change...]

### 📊 Analysis Summary
- Total changes identified: X
- Critical: X, High: X, Medium: X, Low: X
- New epics proposed: X
- Epics to archive: X
- Issues to reorganize: X
- Dependency changes: X
- Interface contract updates: X
- Cross-project impacts: X (other projects needing updates)
```

---

## Phase 5: Refinement Confirmation

After presenting findings, ask:

```markdown
I've identified [X critical, Y high, Z medium, W low] changes for this project.

Please choose how to proceed:

A. Apply all critical changes only (minimum viable refinement) - X changes

B. Apply critical + high priority (recommended) - Y changes

C. Apply all changes (most thorough) - Z changes

D. Apply specific changes by number (specify which)

E. Skip and leave project as-is

Please respond with your choice (A-E) or list specific change numbers.
```

---

## Phase 6: Apply Changes

Once user confirms which changes to apply:

### 6.1 Project Description Updates

If project scope changed:
```
update_project:
  id: "{project-id}"
  description: "{updated description with new scope}"
  summary: "{updated summary if needed}"
```

### 6.2 Epic Creation

For new epics, create **epic-level issues only** (no sub-issues):
```
create_issue:
  title: "{epic name}"
  team: (same as project)
  project: "{project name}"
  description: |
    ## Summary
    [Epic summary]

    ## Deliverables
    - [ ] [Deliverable 1]

    ## Acceptance Criteria
    - [ ] [Criterion 1]

    ## Dependencies
    - Blocked by: [other epics]
    - Blocks: [dependent epics]
```

**IMPORTANT:** Do NOT create sub-issues. Sub-issue creation is handled by `/eng:issue:expand`. This command only creates or updates epics.

### 6.3 Issue Updates

For reorganized issues:
```
update_issue:
  id: "{issue-id}"
  parentId: "{new-parent-epic-id}"
```

For updated descriptions:
```
update_issue:
  id: "{issue-id}"
  description: "{updated description}"
```

### 6.4 Dependency Updates

**IMPORTANT:** When updating dependencies, pass the COMPLETE list of all dependencies (not just new ones):

```
update_issue:
  id: "{issue-id}"
  blockedBy: ["{all-blocking-issue-ids}"]  # REPLACES existing
```

### 6.5 Archive Obsolete Issues

For issues no longer needed:
```
update_issue:
  id: "{issue-id}"
  state: "Canceled"
```

Add comment explaining why:
```
create_comment:
  issueId: "{issue-id}"
  body: "Archived during project refinement: [reason]"
```

### 6.6 Track Changes

```markdown
### Changes Applied

#### Project Scope
- [Description of scope changes]

#### Epics Created
1. [Epic Title] - [URL]

#### Issues Reorganized
1. [Issue] moved from [Old Epic] to [New Epic]

#### Dependencies Updated
1. [Epic A] now blocks [Epic B]

#### Issues Archived
1. [Issue Title] - Reason: [rationale]
```

---

## Phase 7: Re-Analysis

After changes are applied, automatically re-analyze:

```markdown
### Re-Analysis Results

#### ✅ Changes Successfully Applied
1. [Change...]

#### ⚠️ New Issues Identified
1. [Issue...] (if any)

#### 🔄 Remaining Work
1. [Remaining change...] (if any)

### Updated Dependency Graph
```
[Updated DAG visualization]
```

### Updated Epic Summary
| Epic | Status | Sub-issues | Blocks | Blocked By |
|------|--------|------------|--------|------------|
| ... | ... | ... | ... | ... |

**Next steps - choose one:**

A. Continue refining (address remaining issues)

B. Project structure is ready - proceed to epic expansion

C. Export structure for team review

D. Start fresh analysis
```

---

## Phase 8: Final Readiness Check

When user indicates project is ready (option B):

```markdown
### Final Project Structure Validation

✅ **Project Structure Ready:**
- Clear scope and success criteria
- All epics have clear deliverables
- Dependencies form valid DAG (no cycles)
- No orphaned issues
- Consistent labeling

⚠️ **Remaining Considerations:**
1. [Any medium/low changes still pending]
2. [Areas that may need attention during expansion]

📋 **Project Structure Score: [X]/10**

Breakdown:
- Scope clarity: [score]/10
- Epic completeness: [score]/10
- Dependency structure: [score]/10
- Issue organization: [score]/10

### Updated Implementation Order

Based on dependencies, recommended execution order:

1. **Phase 1 (No blockers):**
   - [Epic A]
   - [Epic B]

2. **Phase 2 (After Phase 1):**
   - [Epic C] (requires Epic A)
   - [Epic D] (requires Epic B)

3. **Phase 3 (Final integration):**
   - [Epic E] (requires Epic C, D)

📋 **Recommended Next Steps:**

1. `/eng:project:expand {project}` - Create rich issues for epics
2. `/eng:issue:expand {epic-id}` - Break down large epics
3. Share with team for feedback

**Is the project structure ready for epic expansion? (yes/no)**
```

---

## Key Principles

- **Preserve valid structure** — Only change what needs changing
- **Maintain dependency integrity** — No circular dependencies, valid DAG
- **User confirmation required** — Never assume, always confirm changes
- **Atomic changes** — Each change should be independently valuable
- **Document rationale** — Comments on archived issues, change log

---

## When to Use This Command

✅ **Good use cases:**
- Scope changed mid-project (new requirements, reduced scope)
- Design document updated after project creation
- Team feedback requires structural changes
- Dependencies need reorganization
- Project feels disorganized, needs cleanup

❌ **Not ideal for:**
- Creating a new project (use `/eng:project:new`)
- Creating epic issues (use `/eng:project:expand`)
- Breaking down individual epics (use `/eng:issue:expand`)
- Simple issue creation (use `/eng:issue:new`)

---

## Integration with Other Commands

```
Design Phase:
  /eng:design:brainstorm → /eng:design:refine → design.md

Project Phase:
  /eng:project:new → /eng:project:refine → /eng:issue:expand (per epic)

Epic Phase:
  /eng:issue:expand → /eng:plan:new → /eng:do
```

**Scope boundaries:**
| Command | Creates |
|---------|---------|
| `eng:project:new` | Linear Project (no issues) |
| `eng:project:refine` | Updates project + creates/updates **epics only** |
| `eng:issue:expand` | Creates **sub-issues** under an epic |

This command adjusts project scope and epic structure. Use `/eng:issue:expand` afterward to break epics into implementation-ready sub-issues.
