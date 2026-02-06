---
description: Iteratively refine an existing design document for clarity and completeness
argument-hint: <notion-url-or-file-path>
---

# Refine Design

Analyze and iteratively refine design documents to ensure clarity, completeness, and feasibility. This command performs comprehensive analysis, identifies issues, applies fixes, and re-validates until the design is ready for implementation planning.

<input>
$ARGUMENTS
</input>

**Example usage:**
```bash
/eng:design:refine https://notion.so/Design-abc123
/eng:design:refine docs/plans/2024-12-18-auth-design.md
```

---

## Phase 1: Load the Design

Determine the source type and fetch the document:

**If Notion URL/ID:**
- Use `mcp__notion__notion-fetch` to retrieve content
- Note the page ID for later updates

**If local file path:**
- Use Read tool to load the document
- Note the file path for later edits

---

## Phase 2: Initial Analysis

Perform comprehensive analysis checking for:

### Design Quality Issues

**Problem Definition:**
- Clear problem statement with user/business impact
- Well-defined goals and non-goals
- Success criteria that are measurable

**Technical Soundness:**
- Architecture decisions justified
- Component responsibilities clear
- Data flow documented
- Error handling addressed
- Edge cases considered

**Feasibility:**
- Technical constraints acknowledged
- Integration points identified
- Dependencies documented
- Performance implications considered

**Completeness:**
- All major components covered
- Open questions explicitly listed
- Alternatives considered and rejected with reasoning

### Terminology & Consistency
- Consistent naming throughout
- Terms aligned with codebase conventions
- No undefined acronyms or jargon

### Actionability
- Design specific enough to create implementation plan
- Clear boundaries between components
- Testability approach outlined

---

## Phase 3: Specialized Analysis

Based on design content, engage relevant agents:

**If design involves UI/frontend:**
- Review component specifications, user flows, accessibility

**If design involves backend/API:**
- Review service boundaries, API contracts, data models

**If design involves data/storage:**
- Review data models, consistency requirements, migration needs

**If design involves security:**
- Review auth flows, data protection, threat considerations

---

## Phase 4: Present Findings

**CRITICAL: Present ALL findings as numbered lists with lettered options.**

```markdown
### 🔴 CRITICAL ISSUES (Blocks implementation planning)

1. [Title] - Section: [X]
   - Problem: [Specific description]
   - Impact: Why this blocks moving forward
   - Proposed Fix: [Specific change]

### 🟠 HIGH PRIORITY (Affects design quality)

2. [Issue...]

### 🟡 MEDIUM PRIORITY (Clarifications needed)

3. [Issue...]

### 🟢 LOW PRIORITY (Nice to have)

4. [Issue...]

### 📊 Analysis Summary
- Total issues found: X
- Critical: X, High: X, Medium: X, Low: X
- Specialized agents consulted: [List]
- Design completeness: X%
- Ready for implementation planning: [Yes/Needs work/Blocked]
```

---

## Phase 5: Refinement Confirmation

After presenting findings, ask:

```markdown
I've identified [X critical, Y high, Z medium, W low] issues in the design.

Please choose how to proceed:

A. Fix all critical issues only (minimum for implementation planning) - X issues

B. Fix critical + high priority (recommended) - Y issues

C. Fix all issues (most thorough) - Z issues

D. Fix specific issues by number (specify which)

E. Skip and proceed as-is (not recommended if critical issues exist)

Please respond with your choice (A-E) or list specific issue numbers.
```

---

## Phase 6: Apply Changes

Once user confirms which issues to fix:

1. **For Notion documents:**
   - Use `mcp__notion__notion-update-page` with `replace_content_range` or `insert_content_after`
   - Preserve document structure

2. **For local files:**
   - Use Edit tool to update the document
   - Maintain original formatting

3. **Track changes:**
   ```markdown
   ### Changes Applied

   1. [Issue #X]: [What was changed]
   2. [Issue #Y]: [What was changed]
   ```

---

## Phase 7: Re-Analysis

After changes are applied, automatically re-analyze:

```markdown
### Re-Analysis Results

#### ✅ Resolved Issues
1. [Issue...]

#### ⚠️ New Issues Found
1. [Issue...] (if any)

#### 🔄 Remaining Issues
1. [Issue...] (if any)

The design is now [X]% ready for implementation planning.

**Next steps - choose one:**

A. Continue refining (address remaining/new issues)

B. Design is ready - proceed to implementation planning

C. Export analysis for team review

D. Start fresh analysis from beginning

Please respond with your choice (A-D).
```

---

## Phase 8: Final Readiness Check

When user indicates design is ready (option B):

```markdown
### Final Design Validation

✅ **Ready for Implementation Planning:**
- Clear problem statement and goals
- All critical issues resolved
- Architecture decisions documented
- Component responsibilities defined
- Data flow and error handling covered
- Open questions explicitly listed

⚠️ **Remaining Considerations:**
1. [Any medium/low issues still present]
2. [Areas that may need detail during implementation]

📋 **Design Completeness Score: [X]/10**

Breakdown:
- Problem clarity: [score]/10
- Architecture soundness: [score]/10
- Component specifications: [score]/10
- Data flow coverage: [score]/10
- Error/edge case handling: [score]/10

📋 **Recommended Next Steps:**

1. `/eng:plan:new` - Create implementation plan from this design
2. `/eng:issue:new` - Create tracking issue for this work
3. Share with team for feedback before implementation

**Is the design ready for implementation planning? (yes/no)**
```

---

## Key Principles

- **Targeted refinement** — Fix specific issues, don't wholesale rewrite
- **Preserve what works** — Only change what needs changing
- **Iterative improvement** — Multiple rounds are expected
- **User confirmation required** — Never assume, always confirm changes
- **Focus on actionability** — Can someone create an implementation plan from this?

---

## When to Use This Command

✅ **Good use cases:**
- Design feels incomplete before creating implementation plan
- Design generated confusion in discussions
- Before sharing design with team for review
- After brainstorming session produced rough design

❌ **Not ideal for:**
- Starting from scratch (use `/eng:design:brainstorm`)
- Implementation plans (use `/eng:plan:refine`)
- Final prose polishing
- Simple formatting fixes
