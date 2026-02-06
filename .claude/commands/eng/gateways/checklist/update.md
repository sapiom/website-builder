---
description: Review partner service checklist and conditionally generate a new dated technical breakdown
---

# Update Partner Service Technical Breakdown

Review the partner service addition checklist and generate an updated technical breakdown if the codebase integration points have changed since the last version.

**Example usage:**
```bash
/eng:gateways:checklist:update    # Review checklist, update breakdown if needed
```

---

## Workflow

### 1. Read Current Documentation

Load the existing checklist and latest technical breakdown:

```
apps/_docs/partner-service-addition/
├── checklist.md                          # Outcomes-focused checklist
└── {date}-technical-breakdown.md         # Latest versioned breakdown
```

Use Glob to find the most recent technical breakdown file by date prefix.

### 2. Gather Current Codebase State

Research the codebase to understand current integration points:

**Frontend Config:**
- `frontend/src/app/(dashboard)/_config/services.ts` - Service definitions
- `frontend/src/app/(dashboard)/_config/service-categories.ts` - Category mappings
- `frontend/src/app/(dashboard)/_components/onboarding/templates/*.ts` - Code snippets

**Frontend Components:**
- `frontend/src/app/(dashboard)/(overview)/_components/services-hub/` - UI components
- `frontend/src/app/(dashboard)/_components/onboarding/modals/AddServiceModal.tsx` - Onboarding

**Backend/Gateway:**
- `apps/x402-gateway-*/` - Gateway service structure
- `apps/CLAUDE.md` - Gateway registry
- `packages/x402-gateway-core/` - Shared infrastructure
- `render.yaml` - Deployment config

**Tests:**
- `e2e/x402-gateways/` - E2E test patterns

### 3. Compare Against Technical Breakdown

Check if the technical breakdown is still accurate:

**Changes that require update:**
- New files added to integration points
- File paths moved or renamed
- New patterns introduced in existing services
- API changes in frontend config types
- New deployment requirements

**Changes that don't require update:**
- Bug fixes in existing files
- Documentation updates
- Non-structural refactors

### 4. Decision Point

Present findings:

```markdown
## Technical Breakdown Review

**Current breakdown:** {date}-technical-breakdown.md
**Files checked:** {N} integration points

### Changes Detected

| Category | Change | Impact |
|----------|--------|--------|
| {category} | {description} | {High/Medium/Low} |

### Recommendation

{A. No update needed - breakdown is current}
{B. Minor updates needed - specify sections}
{C. New breakdown recommended - significant changes}

Select an option or provide guidance.
```

**Wait for user decision before proceeding.**

### 5. Generate New Breakdown (if needed)

If user approves, generate a new technical breakdown:

1. **Create new file:** `apps/_docs/partner-service-addition/{today}-technical-breakdown.md`
2. **Follow structure** from previous breakdown
3. **Update all file paths** to current locations
4. **Add new sections** for any new integration points
5. **Include diff summary** at the end showing what changed from previous version

### 6. Report Results

```markdown
## Update Complete

**Action taken:** {Created new breakdown / No changes needed}
**File:** `apps/_docs/partner-service-addition/{date}-technical-breakdown.md`

**Changes from previous:**
- {Change 1}
- {Change 2}

**Next:** Run `/eng:gateways:checklist:check` to verify all services against the checklist.
```

---

## Technical Breakdown Structure

The breakdown should cover these sections:

1. **Gateway Service Exists** - App directory, modules, env config
2. **Service is Discoverable in UI** - Frontend config files
3. **Onboarding Flow Works** - Code snippets, modal integration
4. **Transactions Track Correctly** - Backend entity linking
5. **Rules Apply to Service** - Rule service selector
6. **Deployment Configuration Exists** - render.yaml entries
7. **Local Development Works** - Seeds, E2E tests

Each section includes:
- Specific file paths with line numbers where applicable
- Expected diff examples
- Verification commands

---

## Quality Checklist

Before generating a new breakdown:
- [ ] All file paths verified to exist
- [ ] Code patterns extracted from actual codebase (not assumed)
- [ ] New integration points documented
- [ ] Deprecated patterns removed
- [ ] Summary table updated with all expected diffs
