# Project Management Workflow

This document describes how we use Claude Code slash commands to manage the lifecycle from design to execution.

---

## Core Principles

### 1. Linear is the Source of Truth
- Projects, epics, and issues live in Linear
- Plans update Linear issues (no separate local plan files)
- Local files are for design artifacts that inform Linear content

### 2. Scoped Context
Each level knows about its interfaces and contracts, but NOT everything else:
- **Epic** knows: its module design, its expected interfaces, its responsibilities
- **Epic** does NOT need: other module designs, other epic details
- **Sub-issue** knows: its epic's interfaces, its specific task
- **Sub-issue** does NOT need: sibling sub-issue details, other epics

This is why we have `interfaces.md` at each level — to limit required context while preventing integration hell.

### 3. Plans are Optional
- Well-scoped sub-issues can execute directly (`eng:do`)
- Plans are for complex work that needs detailed breakdown
- When used, plans update the Linear issue (not separate files)

---

## Directory Structure

```
plans/
  {product}/
    design.md                    # Root design (from design:brainstorm)
    interfaces.md                # Epic-level contracts (from design:decompose)
    modules/
      {module}/
        stub.md                  # Module scope seed (from design:decompose)
        design.md                # Full module design (from design:brainstorm)
        interfaces.md            # Sub-issue contracts (from project:expand)
```

### Interface Files

| File | Level | Purpose | Created By |
|------|-------|---------|------------|
| `plans/{product}/interfaces.md` | Epic-to-epic | Contracts between modules/epics | `design:decompose` |
| `plans/{product}/modules/{module}/interfaces.md` | Sub-issue-to-sub-issue | Contracts within an epic | `project:expand` |

---

## Linear Structure

```
Linear Project (from project:new)
├── Epic Issue (from project:expand)
│   ├── Sub-issue (from issue:expand)
│   ├── Sub-issue
│   └── Sub-issue
├── Epic Issue
│   └── ...
```

---

## Command Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              DESIGN PHASE                                    │
│                                                                             │
│  design:brainstorm ──► design.md                                            │
│         │                                                                   │
│         ▼                                                                   │
│  design:decompose ──► interfaces.md (epic-level) + modules/{name}/stub.md   │
│         │                                                                   │
│         ▼                                                                   │
│  design:brainstorm (per stub) ──► modules/{name}/design.md                  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                             PROJECT PHASE                                    │
│                                                                             │
│  project:new ──► Linear Project (epic definitions in description)           │
│         │        NO epic issues created, NO local project.md                │
│         ▼                                                                   │
│  project:expand ──► Epic issues in Linear                                   │
│                     + modules/{name}/interfaces.md (sub-issue contracts)    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                    ┌─────────────────┴─────────────────┐
                    ▼                                   ▼
┌────────────────────────────────┐    ┌────────────────────────────────────────┐
│  PATH A: Break Down (larger)   │    │  PATH B: Plan Directly (smaller)       │
│                                │    │                                        │
│  issue:expand ──► Sub-issues   │    │  plan:new ──► Updates epic in Linear   │
│         │                      │    │         │                              │
│         ▼                      │    │         ▼                              │
│  eng:do (per sub-issue)        │    │  eng:do (execute epic directly)        │
│                                │    │                                        │
└────────────────────────────────┘    └────────────────────────────────────────┘
```

---

## Command Reference

### Design Commands

| Command | Purpose | Input | Output | Context Reads |
|---------|---------|-------|--------|---------------|
| `design:brainstorm` | Create design from scratch or stub | topic, stub.md, or requirements | `design.md` | If from stub: stub.md, parent interfaces.md, parent design.md |
| `design:decompose` | Split large design into modules | `plans/{product}/design.md` | `interfaces.md` + `modules/{name}/stub.md` | Root design only |
| `design:refine` | Iterate on existing design | design doc path | Updated design doc | The design being refined |

### Project Commands

| Command | Purpose | Input | Output | Context Reads |
|---------|---------|-------|--------|---------------|
| `project:new` | Create Linear Project | module design.md path | Linear Project (NO local files, NO epic issues) | design.md, interfaces.md |
| `project:expand` | Create rich epic issues | Linear Project name/URL | Epic issues + `modules/{name}/interfaces.md` | Project description, module design.md, parent interfaces.md |

### Issue Commands

| Command | Purpose | Input | Output | Context Reads |
|---------|---------|-------|--------|---------------|
| `issue:new` | Create single issue | context + description | Linear issue | Minimal (ad-hoc) |
| `issue:expand` | Break epic into sub-issues | Epic issue ID | Sub-issues in Linear | Epic description, module interfaces.md, module design.md |

### Plan Commands

| Command | Purpose | Input | Output | Context Reads |
|---------|---------|-------|--------|---------------|
| `plan:new` | Create detailed plan for complex work | Linear issue ID | Updates the Linear issue | Issue description, relevant interfaces.md, relevant design.md |
| `plan:refine` | Iterate on existing plan | Linear issue ID | Updates the Linear issue | Issue with existing plan |

### Execution

| Command | Purpose | Input | Output | Context Reads |
|---------|---------|-------|--------|---------------|
| `eng:do` | Execute an issue | Linear issue ID | Code changes, PR | Issue description (may contain plan) |

---

## Context Scoping Rules

### What Each Command Reads

**`project:expand` (creating epic issues):**
```
READS:
├── Linear Project description (epic definitions)
├── plans/{product}/modules/{module}/design.md (full module design)
└── plans/{product}/interfaces.md (what this module must expose/consume)

DOES NOT READ:
├── Other module designs
├── Other module stubs
└── Implementation details of other epics
```

**`issue:expand` (creating sub-issues):**
```
READS:
├── Epic issue description (from Linear)
├── plans/{product}/modules/{module}/interfaces.md (sub-issue contracts)
└── plans/{product}/modules/{module}/design.md (for context)

DOES NOT READ:
├── Other epic descriptions
├── Parent-level interfaces.md
└── Other module designs
```

**`plan:new` (creating detailed plan):**
```
READS:
├── Linear issue description
├── Relevant interfaces.md (module-level for sub-issues, product-level for epics)
├── Relevant design.md
└── Codebase (for implementation patterns)

DOES NOT READ:
├── Other issues
├── Other modules
```

**`eng:do` (executing):**
```
READS:
├── Linear issue description (may contain plan)
├── Codebase (files to modify)

DOES NOT READ:
├── Design docs (should be summarized in issue)
├── Other issues
```

---

## Execution Paths

### Path A: Standard (Epic → Sub-issues → Execute)

For larger epics that need breakdown:

```bash
# 1. Create rich epic issues
/eng:project:expand "Audio Pipeline"
# → Creates SAP-11 through SAP-16 with full details
# → Creates plans/cognitive-overlay/modules/audio-pipeline/interfaces.md

# 2. Break down first epic
/eng:issue:expand SAP-11
# → Creates sub-issues, each clear enough to execute

# 3. Execute sub-issues directly
/eng:do SAP-17  # No plan needed
/eng:do SAP-18
```

### Path B: Direct (Epic → Plan → Execute)

For smaller epics tackled as one unit:

```bash
# 1. Create rich epic issues
/eng:project:expand "Audio Pipeline"

# 2. Plan the epic directly (skip issue:expand)
/eng:plan:new SAP-12
# → Updates SAP-12 with detailed implementation plan

# 3. Execute the epic
/eng:do SAP-12
```

### Path C: Complex Sub-issue (rare)

When a sub-issue is unusually complex:

```bash
# 1. Break down epic
/eng:issue:expand SAP-11
# → Creates sub-issues

# 2. One sub-issue needs more detail
/eng:plan:new SAP-19
# → Updates SAP-19 with detailed plan

# 3. Execute
/eng:do SAP-19
```

---

## When to Use Each Path

| Situation | Path | Commands |
|-----------|------|----------|
| Large epic (2+ weeks of work) | A | project:expand → issue:expand → eng:do |
| Medium epic (1-2 weeks) | A or B | Either path works |
| Small epic (< 1 week) | B | project:expand → plan:new → eng:do |
| Complex sub-issue | C | issue:expand → plan:new → eng:do |
| Simple sub-issue | A | issue:expand → eng:do (no plan) |

---

## Key Differences from Previous Workflow

| Before | After |
|--------|-------|
| `project:new` created epic issues | `project:new` only creates Linear Project |
| Plans saved to local files | Plans update Linear issues |
| Plans always required | Plans optional (well-scoped issues execute directly) |
| Local `project.md` files | No local project files (Linear is source of truth) |
| Module interfaces.md created manually | `project:expand` creates module interfaces.md |

---

## Anti-Patterns to Avoid

1. **Reading everything** — Each command should read only its scoped context
2. **Creating local plan files** — Plans go in Linear
3. **Skipping interfaces.md** — These prevent integration hell
4. **Planning simple sub-issues** — If issue:expand did its job, sub-issues execute directly
5. **Epics without module interfaces.md** — project:expand must create these

---

## File Ownership

| File | Created By | Updated By |
|------|------------|------------|
| `design.md` (root) | `design:brainstorm` | `design:refine` |
| `interfaces.md` (product-level) | `design:decompose` | Manual or `design:refine` |
| `stub.md` | `design:decompose` | Usually not updated |
| `design.md` (module) | `design:brainstorm` | `design:refine` |
| `interfaces.md` (module-level) | `project:expand` | `issue:expand` (if needed) |
| Linear Project | `project:new` | Manual |
| Linear Epic | `project:expand` | `plan:new`, manual |
| Linear Sub-issue | `issue:expand` | `plan:new`, manual |
