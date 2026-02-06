# Project Management Workflow

This document describes how we use Claude Code slash commands to manage the lifecycle from product requirements to engineering work.

## Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           PRODUCT REQUIREMENTS                               │
│                                                                             │
│  Notion: V0 Project Plan                                                    │
│  └── Project tables with Item/Source/Notes/Milestone/Linear columns         │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           PLANNING DOCUMENTS                                 │
│                                                                             │
│  _planning/v0_issues/                                                       │
│  ├── PROJECTS_PLAN.md          # Master plan with all projects              │
│  ├── P1_Onboarding.md          # Detailed breakdown per project             │
│  ├── P2_UIEnhancements.md                                                   │
│  └── ...                                                                    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                    ┌───────────────┼───────────────┐
                    ▼               ▼               ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              LINEAR                                          │
│                                                                             │
│  Project ──────────────────────────────────────────────────────────────┐    │
│  │                                                                     │    │
│  ├── Epic (parent issue) ────────────────────────────────────────┐     │    │
│  │   ├── Sub-issue 1                                             │     │    │
│  │   ├── Sub-issue 2                                             │     │    │
│  │   └── Sub-issue 3                                             │     │    │
│  │                                                               │     │    │
│  ├── Epic (parent issue) ────────────────────────────────────────┘     │    │
│  │   └── ...                                                           │    │
│  └────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           IMPLEMENTATION                                     │
│                                                                             │
│  Git worktrees with feature branches                                        │
│  └── PRs linked back to Linear issues                                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Product → Linear

### Creating Linear Structure from Planning Docs

Use these commands in sequence to translate planning documents into Linear work items.

#### `/projects [path]` — Create Linear Projects

Creates a Linear Project from a planning document. Projects are high-level containers that communicate scope and goals to stakeholders.

```bash
# From a project breakdown file
/projects _planning/v0_issues/P1_Onboarding.md

# From the master plan
/projects _planning/v0_issues/PROJECTS_PLAN.md
```

**What it does:**
1. Reads the planning document
2. Extracts problem statement, scope, success criteria
3. Identifies epics (major workstreams)
4. Creates a Linear Project with business-friendly description
5. Returns the project URL

**Output:** A Linear Project with clear goals, scope boundaries, and an epics table.

---

#### `/epics [project] [path]` — Create Parent Issues (Epics)

Creates epic-level Linear issues that represent major phases or workstreams.

```bash
# Linked to a project (three-tier hierarchy)
/epics "V0 Launch" _planning/v0_issues/P1_Onboarding.md

# Standalone epic (two-tier hierarchy)
/epics _planning/v0_issues/P2_UIEnhancements.md
```

**What it does:**
1. Reads the planning document or description
2. Applies the Working State Principle to design phases
3. Creates a parent issue with deliverables, approach, and child issue outline
4. Links to the specified project (if provided)
5. Returns the epic URL

**Key principle:** Every epic must leave the system in a working, shippable state.

---

#### `/subissues [epic-id]` — Break Down into Child Issues

Decomposes an epic into actionable sub-issues with a clear dependency graph.

```bash
/subissues SAP-123
/subissues https://linear.app/sapiom/issue/SAP-123
```

**What it does:**
1. Fetches the epic from Linear
2. Analyzes scope, components, and acceptance criteria
3. Creates sub-issues sized for 1-3 day PRs
4. Maps dependencies as a DAG (directed acyclic graph)
5. Posts summary and dependency graph as comment on epic
6. Returns URLs of all created sub-issues

**Output format:**
```
| ID | Title | Dependencies | Workstream |
|----|-------|--------------|------------|
| SAP-124 | Add entity links to Agents table | — | feature |
| SAP-125 | Add entity links to Tasks table | SAP-124 | feature |
| SAP-126 | Extract EntityLink component | SAP-124, SAP-125 | refactor |

Dependency graph:
SAP-124 → SAP-125 → SAP-126
```

**Strategy note:** This example uses Vertical Slices—features first, extraction last. For Foundation-First (when 2+ features need the same component), create the foundation ticket with tests for all usage tickets. See Breakdown Strategy Framework in Key Principles.

---

## Phase 2: Tracking Coverage

### Checking Alignment

#### `/sync-status [notion-page] [planning-dir]` — Quick Status Check

Get a quick overview of Notion ↔ Linear alignment without making changes.

```bash
/sync-status 2bc60133b83f815ab903cf4e6db2c93b
/sync-status 2bc60133b83f815ab903cf4e6db2c93b _planning/v0_issues
```

**What it does:**
1. Fetches the Notion page and extracts project tables
2. Scans local planning directory (if provided) for P*.md files
3. Finds matching Linear projects
4. Calculates bidirectional alignment:
   - Notion → Linear: Which items have Linear IDs
   - Linear → Notion: Which issues match Notion items
5. Identifies gaps: unlinked items, orphaned issues, broken links
6. Suggests next steps based on status

**Output:** A terminal report showing coverage by project, sync gaps, and recommendations.

**Use cases:**
- Daily/weekly status checks
- Before sprint planning
- After creating new Linear issues
- Identifying drift between product and engineering

---

### Linking Linear Back to Notion

Use these commands to maintain traceability between product requirements and engineering work.

#### `/check-coverage [projects]` — Analyze and Propose Links

Analyzes coverage between Notion requirements and Linear issues, then generates a proposal file.

```bash
/check-coverage "V0 Launch"
/check-coverage "Onboarding" "UI Polish"
```

**What it does:**
1. Fetches the Notion project plan (page ID: `2bc60133b83f815ab903cf4e6db2c93b`)
2. Extracts all project requirement tables
3. Fetches Linear issues from specified project(s)
4. Calculates current coverage percentage
5. Proposes links with confidence levels (high/medium/low/none)
6. Creates `_planning/coverage-report-YYYY-MM-DD.md`

**Output file structure:**
```markdown
# Coverage Report - 2024-12-02

## Summary
| Metric | Count |
|--------|-------|
| Total Notion Items | 45 |
| Already Linked | 12 |
| Proposed Links | 25 |
| Coverage (current) | 27% |

## Proposed Links
| Item | Proposed Linear | Confidence | Notes |
|------|-----------------|------------|-------|
| Quick Setup Wizard | SAP-45 | high | Title match |

## Approved Links
<!-- Edit this section, then run /link-coverage -->
| Project | Item | Linear ID |
|---------|------|-----------|
| P1 | Quick Setup Wizard | SAP-45 |
```

---

#### `/link-coverage [report-file]` — Apply Approved Links

Applies the approved links from a coverage report to Notion.

```bash
/link-coverage _planning/coverage-report-2024-12-02.md
```

**What it does:**
1. Reads the "Approved Links" section from the report
2. Validates items exist in Notion and aren't already linked
3. Confirms with user before applying
4. Updates Notion tables one cell at a time (safe, surgical updates)
5. Reports results and new coverage percentage

**Safety features:**
- Never overwrites existing Linear IDs
- Updates one cell at a time
- Requires user confirmation before writing

---

## Phase 3: Implementation

### Working on Issues

#### `/work [issue-id]` — Implement a Sub-Issue

Implements a single Linear sub-issue end-to-end.

```bash
/work SAP-123
/work https://linear.app/sapiom/issue/SAP-123
```

**What it does:**
1. Fetches issue details from Linear
2. Creates/navigates to a git worktree (`worktrees/sap-123-feature-name/`)
3. Marks issue as "In Progress" in Linear
4. Reviews parent epic and prior work for context
5. Posts context digest as comment on the issue
6. Implements the solution following project conventions
7. Creates commit and opens PR
8. Updates Linear status to "In Review"
9. Returns structured work report

**Output:**
```xml
<work_output>
- Issue: SAP-123
- Worktree: worktrees/sap-123-entity-link
- Branch: sap-123-entity-link
- PR: https://github.com/org/repo/pull/456
- Summary: Created EntityLink component with click-to-open slideout
- Files Changed: src/components/EntityLink.tsx, src/hooks/useSlideout.ts
- Tests: Added unit tests for EntityLink, manual testing in dev
- Follow-ups: None
</work_output>
```

---

## Complete Workflow Example

### Starting a New Project

```bash
# 1. Create Linear Project from planning doc
/projects _planning/v0_issues/P1_Onboarding.md

# 2. Create epics for each major workstream
/epics "V0 Launch - Onboarding" _planning/v0_issues/P1_Onboarding.md

# 3. Break down each epic into sub-issues
/subissues SAP-100  # Quick Setup Wizard epic
/subissues SAP-101  # API Key Management epic

# 4. Check coverage and link back to Notion
/check-coverage "V0 Launch - Onboarding"
# Review _planning/coverage-report-YYYY-MM-DD.md
/link-coverage _planning/coverage-report-2024-12-02.md

# 5. Start implementing
/work SAP-102  # First sub-issue
```

### Ongoing Work

```bash
# Quick status check (read-only)
/sync-status 2bc60133b83f815ab903cf4e6db2c93b _planning/v0_issues

# If sync-status shows gaps, generate a detailed proposal
/check-coverage "V0 Launch"

# Pick up a sub-issue
/work SAP-105
```

---

## Reference Files

| File | Purpose |
|------|---------|
| `_templates/PROJECT_TEMPLATE.md` | Structure for Linear Projects |
| `_templates/EPIC_TEMPLATE.md` | Structure for epic issues |
| `_templates/ISSUE_TEMPLATE.md` | Structure for sub-issues |
| `_templates/CLAUDE.md` | Hierarchy context and conventions |
| `.claude/utils/notion-table-utils.md` | Notion table parsing guidance |

---

## Key Principles

### Working State Principle
Every phase/epic/sub-issue must leave the system in a working, potentially shippable state. No "wire everything together at the end" or "fix errors from previous phase" tasks.

### Breakdown Strategy Framework

Choose the right strategy based on work type. See `/epics` and `/subissues` commands for detailed guidance.

| Strategy | When to Use | Key Requirement |
|----------|-------------|-----------------|
| **Vertical Slices** (default) | User-facing features, UI work | Each ticket delivers visible change |
| **Foundation-First** | Shared component for 2+ features in same epic | Foundation includes tests for all usage tickets |
| **Experiment→Formalize** | Uncertain/exploratory work | Working spike, then extraction |

**The test requirement for Foundation-First is non-negotiable**: If you can't write tests that exercise the foundation for all planned use cases, use Vertical Slices instead.

### Depth-First for Refactoring
When refactoring existing code, complete one module entirely before moving to the next.

### Independence
- Sub-issues should be completable in 1-3 days
- Each PR should be independently mergeable
- Every sub-issue should deliver user-visible value or integrate with existing code

### Traceability
- Linear issues link back to Notion requirements via the "Linear" column
- PRs reference Linear issues in their description
- Coverage reports track what's linked and what's missing
