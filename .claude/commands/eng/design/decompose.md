---
description: Decompose a large design into module stubs with shared interface contracts
argument-hint: <design-path>
---

# Design Decomposition

Break down a large design into module boundaries with shared interface contracts. Creates stubs for each module that can be individually brainstormed.

<input>
$ARGUMENTS
</input>

**Example usage:**
```bash
/eng:design:decompose plans/cognitive-overlay/design.md
```

---

## When to Use This Command

After `/eng:design:brainstorm` produces a design that's too large to plan in one shot:
- Design has 4+ distinct modules/phases
- Different parts could be worked on in parallel
- A single plan would be 500+ lines
- You want to parallelize across multiple Claude Code sessions

---

## The Process

### 1. Analyze the Parent Design

Read the design and identify:

**Module candidates:**
- Components with clear input/output boundaries
- Sections with distinct technologies
- Parts with minimal cross-dependencies
- Natural layers (data, API, UI, etc.)

**Interface points:**
- Data structures shared between modules
- API contracts (function signatures, message formats)
- Event/message boundaries

### 2. Propose Decomposition

Present a decomposition proposal:

```markdown
## Proposed Decomposition

Based on [design name], I suggest splitting into {N} modules:

| # | Module | Scope | Depends On | Exposes |
|---|--------|-------|------------|---------|
| 1 | [Name] | [Brief scope] | [Interfaces it consumes] | [Interfaces it produces] |
| 2 | [Name] | [Brief scope] | [Interfaces it consumes] | [Interfaces it produces] |
| ... |

### Dependency Graph

```
[Module A] ──→ [Interfaces] ←── [Module B]
                    ↑
               [Module C]
```

### Parallelization

- Modules [X, Y, Z] can be brainstormed/built in parallel once interfaces are defined
- Module [W] depends on [X] being defined first
```

**Ask:**
- A. This decomposition looks good
- B. Merge some modules (specify which)
- C. Split further (specify where)
- D. Different boundaries (explain)

### 3. Define Interface Contracts

**This is the critical output for parallel work.**

Create `interfaces.md` with all shared contracts:

```markdown
# Interface Contracts: [Project Name]

These contracts are shared between modules. Changes require coordination across all dependent modules.

---

## Data Models

### [ModelName]
```json
{
  "field1": "type",
  "field2": "type"
}
```
**Owner:** [Module that produces this]
**Consumers:** [Modules that consume this]

---

## API Contracts

### [Contract Name]
**Direction:** [Producer Module] → [Consumer Module]
**Signature:** `function_name(param: Type) -> ReturnType`
**Description:** [What this does]

---

## Event Contracts

### [EventName]
**Producer:** [Module]
**Consumers:** [Modules]
**Payload:** `{ ... }`
**When triggered:** [Condition]

---

## Invariants

Things that must always be true across the system:
- [Invariant 1]
- [Invariant 2]
```

### 4. Create Module Stubs

For each module, create a **stub** file - NOT a full design. The stub contains enough context to seed a brainstorm session.

**Directory structure:** Create `modules/{module-name}/stub.md`

```markdown
# Module Stub: [Module Name]

**Parent Design:** [../../design.md](../../design.md)
**Interfaces:** [../../interfaces.md](../../interfaces.md)

---

## Scope

This module is responsible for:
- [Responsibility 1]
- [Responsibility 2]

**Out of scope** (handled by other modules):
- [Thing 1] → see [Module X]
- [Thing 2] → see [Module Y]

---

## Interface Requirements

### Inputs (must consume)
From interfaces.md, this module receives:
- [Data/Event name]: [brief description]

### Outputs (must produce)
From interfaces.md, this module must provide:
- [Data/Event name]: [brief description]

---

## Constraints

Inherited from parent design:
- [Constraint 1]
- [Constraint 2]

---

## Open Questions for Brainstorm

- [Question specific to this module]
- [Another question]

---

## Context from Parent

[Relevant excerpts from the parent design that apply to this module - architecture decisions, tech choices, etc.]
```

### 5. Update Parent Design

Add a decomposition section to the parent:

```markdown
---

## Decomposition

This design has been decomposed into {N} independently brainstormable modules:

| Module | Stub | Design | Status |
|--------|------|--------|--------|
| [Name] | [stub](./modules/{name}/stub.md) | — | Not started |
| [Name] | [stub](./modules/{name}/stub.md) | — | Not started |

**Shared interfaces:** [interfaces.md](./interfaces.md)

### Recommended Order

1. **First:** Define interfaces (done)
2. **Parallel:** [Module A], [Module B], [Module C] - no dependencies on each other
3. **After [A]:** [Module D] - depends on A's design choices
4. **Last:** [Integration Module] - ties everything together
```

---

## Output Structure

```
plans/{project}/
  design.md                  # Parent design (updated with decomposition section)
  interfaces.md              # Shared contracts (KEY OUTPUT)
  modules/
    {module-1}/
      stub.md                # Brainstorm seed for module 1
      design.md              # Created later by /eng:design:brainstorm
    {module-2}/
      stub.md                # Brainstorm seed for module 2
      design.md              # Created later by /eng:design:brainstorm
    {module-3}/
      stub.md                # Brainstorm seed for module 3
  projects/
    {module-1}.md            # Created by /eng:project:new
```

---

## After Decomposition

Report back:

```markdown
## Decomposition Complete

**Parent design:** `[path]`
**Interface contracts:** `[path]`

**Module stubs created:**
1. `modules/{module-1}/stub.md` - [brief scope]
2. `modules/{module-2}/stub.md` - [brief scope]
3. `modules/{module-3}/stub.md` - [brief scope]

---

### Next Steps

Run `/eng:design:brainstorm` for each stub to create full designs:

```bash
# Can be done in parallel (different sessions):
/eng:design:brainstorm plans/{project}/modules/{module-1}/stub.md
/eng:design:brainstorm plans/{project}/modules/{module-2}/stub.md

# Should wait for [module-1]:
/eng:design:brainstorm plans/{project}/modules/{module-3}/stub.md
```

Each brainstorm will create a `design.md` in the module folder that can then be clarified into a project with `/eng:project:new`.
```

---

## Key Principles

- **Stubs, not designs:** Decompose creates seeds for brainstorming, not finished designs
- **Interface-first:** Define contracts before anything else - this prevents drift
- **Minimize coupling:** Good decomposition has thin interfaces between modules
- **Single owner per interface:** One module "owns" each contract
- **Context preservation:** Stubs carry enough parent context to brainstorm without re-reading everything
