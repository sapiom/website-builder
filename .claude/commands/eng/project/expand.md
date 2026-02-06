---
description: Create rich epic issues for a Linear project
argument-hint: [project-name-or-url]
---

You are an AI assistant tasked with creating **rich epic issues** for a Linear Project. These epics will be detailed enough to either:
- Break down into sub-issues (`/eng:issue:expand`), OR
- Plan and execute directly (`/eng:plan:new` → `/eng:do`)

<input>
# $ARGUMENTS
</input>

**Example usage:**
```bash
/eng:project:expand "Audio Pipeline"
/eng:project:expand https://linear.app/sapiom/project/abc123
```

---

## Your Goal

Create epic issues that are **rich enough to act on**:
1. Clear deliverables and acceptance criteria
2. Implementation approach (high-level)
3. Files/areas affected
4. Dependencies on other epics
5. Module-level interfaces.md for sub-issue coordination

**Important:** This command creates epic issues AND the module-level `interfaces.md` that will guide sub-issue breakdown.

---

## Workflow

### 1. Fetch Project Context

Use Linear MCP to get the project:
- `get_project` with the project name or URL
- Extract: epic definitions, scope, success criteria from description

### 2. Locate Design Documents

From the project description, find the design document path. Then read:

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

### 3. Draft Epic Issues

For each epic defined in the project, create a rich issue:

```markdown
## Summary
[2-3 sentences: what this epic delivers and why it matters]

## Deliverables
- [ ] [Major deliverable 1]
- [ ] [Major deliverable 2]
- [ ] [Major deliverable 3]

## Implementation Approach
[High-level strategy — not detailed tasks, but enough to understand the work]

### Key Components
- [Component 1]: [What it does]
- [Component 2]: [What it does]

### Files/Areas Affected
- `src/{path}/` - [What changes]
- `tests/{path}/` - [Test coverage]

## Interface Contracts

### Inputs (from other modules/epics)
From `interfaces.md`, this epic receives:
- [Data/API]: [Brief description]

### Outputs (to other modules/epics)
From `interfaces.md`, this epic must provide:
- [Data/API]: [Brief description]

## Acceptance Criteria
- [ ] [Specific, testable outcome]
- [ ] [Specific, testable outcome]
- [ ] [Specific, testable outcome]

## Dependencies
- **Blocked by:** [Other epic or "None"]
- **Blocks:** [Other epics that depend on this]

## Sub-Issue Preview
When broken down, this epic will likely include:
| Sub-issue | Description |
|-----------|-------------|
| [Name] | [What it delivers] |
| [Name] | [What it delivers] |

---

**Design reference:** `plans/{product}/modules/{module}/design.md`
**Module interfaces:** `plans/{product}/modules/{module}/interfaces.md`
```

### 4. Create Module-Level interfaces.md

Before creating epic issues, create the module-level interfaces file:

```markdown
# Module Interfaces: {Module Name}

These contracts define boundaries between sub-issues within this epic.
Following these interfaces enables parallel development and prevents integration issues.

---

## Data Models

### {ModelName}
```python
@dataclass
class ModelName:
    field1: Type  # Description
    field2: Type  # Description
```
**Owner:** [Which sub-issue creates this]
**Consumers:** [Which sub-issues use this]

---

## Component Interfaces

### {ComponentName}
**Purpose:** [What this component does]
**Interface:**
```python
class ComponentName(Protocol):
    def method(self, param: Type) -> ReturnType:
        """Description"""
        ...
```
**Owner:** [Which sub-issue implements this]
**Consumers:** [Which sub-issues depend on this]

---

## Integration Points

### {Integration Name}
**From:** [Component A]
**To:** [Component B]
**Contract:** [How they communicate]
**Tested by:** [Which sub-issue tests this integration]

---

## Test Contracts

Each sub-issue must:
1. [Testing requirement]
2. [Testing requirement]

## Invariants

Things that must always be true:
- [Invariant 1]
- [Invariant 2]
```

Save to: `plans/{product}/modules/{module}/interfaces.md`

### 5. Present the Plan

Present in `<plan>` tags:
- List of epics to create (with brief descriptions)
- Module interfaces.md content preview
- Dependency graph

**Wait for user approval before proceeding.**

### 6. Create in Linear

Once approved:

1. **Save module interfaces.md:**
   - Path: `plans/{product}/modules/{module}/interfaces.md`

2. **Create epic issues using Linear MCP:**
   ```
   create_issue:
     title: "{epic name}"
     team: (same as project)
     project: "{project name}"
     description: "{rich epic content}"
   ```

3. **Set up blocking relationships:**
   - Use `update_issue` to set `blockedBy` based on dependencies

4. **Report back:**
   - Return epic URLs
   - Return interfaces.md path
   - Suggest next steps based on epic size

---

## Context Scoping

**This command reads:**
- Linear Project description
- `plans/{product}/modules/{module}/design.md`
- `plans/{product}/interfaces.md` (product-level)

**This command does NOT read:**
- Other module designs
- Codebase (not needed yet)
- Other module stubs

---

## Output

| Output | Location |
|--------|----------|
| Epic issues | Linear (linked to project) |
| Module interfaces.md | `plans/{product}/modules/{module}/interfaces.md` |

---

## Next Steps

After creating epics, suggest based on epic size:

**For larger epics (2+ weeks):**
```
Epics created. Next: `/eng:issue:expand {epic-id}` to break down into sub-issues.
```

**For smaller epics (< 1 week):**
```
Epics created. These are small enough to plan directly.
Next: `/eng:plan:new {epic-id}` to create implementation plan.
```

---

## Breakdown Strategy Framework

When designing epic structure and sub-issue previews, consider which strategy fits:

### Strategy 1: Vertical Slices (Default)

**Use for**: User-facing features, UI work, most frontend changes

Build each feature end-to-end. Extract patterns only when a second use case needs them.

```
Epic: Add entity links to tables
├── Add entity links to Agents table (working feature)
├── Add entity links to Tasks table (reuses pattern)
└── Extract EntityLink component (refactor, if needed)
```

### Strategy 2: Foundation-First (When Justified)

**Use for**: Shared component needed by 2+ features **in the same epic**, database migrations, backend services with clear contracts

Build foundation first, BUT include tests exercising all planned use cases.

```
Epic: Add entity links to tables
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
Epic: Add AI suggestions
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

---

## Quality Checklist

Before creating epics, verify:
- [ ] Each epic has clear deliverables
- [ ] Acceptance criteria are testable
- [ ] Dependencies are explicit
- [ ] Interface contracts are defined
- [ ] Sub-issue preview gives sense of breakdown
- [ ] Module interfaces.md covers all integration points
- [ ] Breakdown strategy is appropriate for the work type
