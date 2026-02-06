---
description: Run partner service checklist against all gateways (or one) and conditionally create Linear issues for gaps
argument-hint: [service-name]
---

# Check Partner Service Integration

Run the partner service addition checklist against all gateway services to verify integration completeness. Optionally filter to a single service. Creates Linear issues to track remaining work for services with gaps.

<input>
$ARGUMENTS
</input>

**Example usage:**
```bash
/eng:gateways:checklist:check                 # Check ALL gateways (default)
/eng:gateways:checklist:check {service}       # Check only a specific service
```

---

## Workflow

### 1. Discover Gateways

List all gateway services from `apps/x402-gateway-*/`:

```bash
Glob: apps/x402-gateway-*/
```

Extract service names from directory names (e.g., `x402-gateway-{name}` → `{name}`).

### 2. Parse Arguments

**If empty:** Check ALL discovered gateways.

**If service name provided:** Filter to just that service.

**Service name normalization:**
- Normalize case and separators (kebab-case, lowercase)
- Match against discovered gateway directory names
- Fuzzy match common variations (e.g., `fal.ai` → `fal`)

### 2. Load Documentation

Read the checklist and latest technical breakdown:

```
apps/_docs/partner-service-addition/
├── checklist.md
└── {latest}-technical-breakdown.md
```

### 3. Verify Each Checklist Item

For each section of the checklist, verify the service's integration status:

---

#### Section 1: Gateway Service Exists

| Check | Verification Method |
|-------|---------------------|
| Gateway app directory exists | `Glob: apps/x402-gateway-{name}/**` |
| Uses GatewayCoreModule | Read app.module.ts, check import |
| Has Env class | Read config/env.ts |
| X402-decorated endpoints | Grep for `@X402Payment` in controller |
| Price resolver exists | Glob for `*price-resolver*.ts` or `*price*.ts` |
| Dedicated database | Check env.ts for DATABASE_NAME |
| Health check responds | Check for `/health` endpoint in controller |

---

#### Section 2: Service is Discoverable in UI

| Check | Verification Method |
|-------|---------------------|
| In services.ts | Read services.ts, search for service id |
| Correct category | Read service-categories.ts, check serviceIds arrays |
| Has pricing config | Check pricing array in services.ts |
| Has docsUrl | Check docsUrl in services.ts |

---

#### Section 3: Onboarding Flow Works

| Check | Verification Method |
|-------|---------------------|
| Code snippets exist | Glob `templates/*{name}*.ts` |
| Wired in AddServiceModal | Read AddServiceModal.tsx, check switch/case |

---

#### Section 4: Transactions Track Correctly

| Check | Verification Method |
|-------|---------------------|
| backendName matches | Compare services.ts backendName with gateway service name |

---

#### Section 5: Rules Apply to Service

| Check | Verification Method |
|-------|---------------------|
| (Auto-works if transactions work) | N/A - verified by transaction checks |

---

#### Section 6: Deployment Configuration Exists

| Check | Verification Method |
|-------|---------------------|
| In render.yaml (prod) | Grep render.yaml for service name prod |
| In render.yaml (dev) | Grep render.yaml for service name dev |
| Build filter paths | Check buildFilter in render.yaml entry |

---

#### Section 7: Local Development Works

| Check | Verification Method |
|-------|---------------------|
| E2E tests exist | Glob `e2e/x402-gateways/*{name}*` |
| In apps/CLAUDE.md | Read apps/CLAUDE.md, check for service entry |

---

### 4. Generate Report

Present a comprehensive checklist report for all services:

```markdown
## Partner Service Checklist Report

**Services discovered:** {N} (from apps/x402-gateway-*/)
**Date:** {today}

---

## Summary

| Service | Gateway | UI Config | Onboarding | Transactions | Deployment | Local Dev | Overall |
|---------|---------|-----------|------------|--------------|------------|-----------|---------|
{For each discovered service:}
| {name} | {x}/7 {icon} | {x}/4 {icon} | {x}/2 {icon} | {x}/1 {icon} | {x}/3 {icon} | {x}/2 {icon} | **{status}** |

**Legend:** ✅ Complete | ⚠️ Partial | ❌ Missing

**Status values:** Ready (all passing) | Gaps (blocking issues) | Partial (non-blocking only)

---

## Services with Gaps

{For each service where Overall != Ready:}

### {Service Name}

**Gateway:** `apps/x402-gateway-{name}/`
**services.ts status:** {available | coming_soon | not found}
**Blocking gaps:** {N}

| Gap | Category | Blocking |
|-----|----------|----------|
{For each failing check:}
| {description} | {category} | {Yes/No} |

---

## Next Steps

A. Create Linear issues for all services with gaps ({N} issues)
B. Create Linear issue for specific service
C. Just show report (no action)
```

**Wait for user selection.**

### 5. Create Linear Issues (if selected)

**Option A: Create issues for all services with gaps**

For each service with blocking gaps, create a separate Linear issue:

**Issue Structure (per service):**

```markdown
## Summary

Complete {Service Name} integration across frontend and deployment touchpoints. The gateway service exists but several integration points are missing.

## Requirements

### Must Have
{For each gap marked as blocking:}
- [ ] {Gap description}

### Nice to Have
{For each gap marked as non-blocking:}
- [ ] {Gap description}

## Implementation

### Files to Modify
{List specific files from technical breakdown}

## Acceptance Criteria
- [ ] All checklist items pass for {service name}
- [ ] Service appears correctly in Services Hub
- [ ] Onboarding flow works end-to-end

## Reference
- Checklist: `apps/_docs/partner-service-addition/checklist.md`
- Technical breakdown: `apps/_docs/partner-service-addition/{date}-technical-breakdown.md`
```

**Create using Linear MCP:**
```
create_issue:
  title: "Complete {Service Name} gateway integration"
  description: "{issue body}"
  team: "Engineering"
  labels: ["x402-gateway", "integration"]
```

**Option B: Create issue for specific service**

Prompt user for which service, then create single issue as above.

### 6. Report Results

```markdown
## Check Complete

**Services checked:** {N}
**Ready for launch:** {N} services
**Gaps remaining:** {N} services

{If issues created:}
**Issues created:**
{For each service with issue:}
- {service name}: {Linear URL}

{If all services passing:}
**All services ready!** No action needed.

{For services ready but marked coming_soon in services.ts:}
**Ready to launch:** These services pass all checks but are marked `coming_soon`.
Update status to `available` in `frontend/src/app/(dashboard)/_config/services.ts`:
{For each:}
- {service name}
```

---

## Verification Commands

The check uses these tools (run for each service):

```bash
# Discover all gateways
Glob: apps/x402-gateway-*/

# Check frontend config (once, extract all services)
Read: frontend/src/app/(dashboard)/_config/services.ts
Read: frontend/src/app/(dashboard)/_config/service-categories.ts

# Check code snippets (per service)
Glob: frontend/src/app/(dashboard)/_components/onboarding/templates/*{name}*

# Check modal wiring (once, check all cases)
Read: frontend/src/app/(dashboard)/_components/onboarding/modals/AddServiceModal.tsx

# Check deployment (once, grep for each service)
Grep: render.yaml for "x402-gateway-{name}"

# Check E2E tests (per service)
Glob: e2e/x402-gateways/*{name}*

# Check gateway registry
Read: apps/CLAUDE.md
```

---

## Priority Levels

Gaps are categorized by blocking status:

**Blocking (must fix before launch):**
- Not in services.ts
- No code snippets
- Not in render.yaml

**Non-blocking (can launch without):**
- Missing E2E tests
- Missing from apps/CLAUDE.md
- No docsUrl configured
