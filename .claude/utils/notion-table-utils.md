# Notion Table Utilities

Reference documentation for parsing and updating Notion project requirement tables.

## Overview

Project requirement tables in Notion follow a standard format with columns:
- **Item** - Requirement name
- **Source** - Origin (Figma, DvD, tracker, sync)
- **Notes** - Additional context
- **Milestone** - Target milestone
- **Linear** - Linear issue ID (e.g., SAP-123)

This document provides guidance for Claude when working with these tables via MCP tools.

---

## Table Format

### Notion XML Structure

Tables in Notion's markdown format look like this:

```xml
<table header-row="true">
<colgroup>
<col width="200">
<col width="100">
<col width="300">
<col width="92">
<col>
</colgroup>
<tr>
<td>**Item**</td>
<td>**Source**</td>
<td>**Notes**</td>
<td>Milestone</td>
<td>Linear</td>
</tr>
<tr>
<td>Quick Setup Wizard</td>
<td>Figma</td>
<td>4-step: Select Agent → Wrap Agent → Fetch Services → Add Rule</td>
<td></td>
<td></td>
</tr>
</table>
```

### Key Characteristics

1. **Header row**: First `<tr>` contains column names (often bold with `**`)
2. **Data rows**: Subsequent `<tr>` elements contain requirement data
3. **Empty cells**: May be truly empty `<td></td>` or contain whitespace
4. **Linear column**: Typically last column, empty until linked

---

## Identifying Project Tables

### Detection Criteria

A table is a project requirement table if:
1. It has `header-row="true"` attribute
2. Headers include both "Item" and "Linear" columns (case-insensitive)
3. Located under a project heading (P1, P2, etc.)

### Project Identification

Look at content **before** the table to find the project:

```markdown
## P1: Onboarding & API Keys

<table ...>
```

Patterns to match:
- `## P1:` or `### P1:` (heading with project ID)
- `Project 1:` (spelled out)

---

## Reading Tables

### Step-by-Step Process

1. **Fetch the Notion page** using `mcp__notion__notion-fetch`
2. **Locate tables** by finding `<table header-row="true">` elements
3. **Check headers** - first `<tr>` should have Item and Linear columns
4. **Extract data** - parse subsequent `<tr>` elements

### Extracting Cell Content

Cell content may include formatting:
- Bold: `**text**`
- Links: `[text](url)`
- Plain text

When comparing items, normalize by:
- Removing `**` markers
- Converting to lowercase
- Trimming whitespace

---

## Updating Tables

### CRITICAL: Safety Guidelines

**DO NOT** replace entire tables. Instead:
1. Update **one cell at a time** using `replace_content_range`
2. Use precise `selection_with_ellipsis` to target specific cells
3. **Always confirm** with user before making changes
4. Verify the update by re-fetching the page

### Update Strategy

To update the Linear column for "Quick Setup Wizard" with "SAP-45":

1. **Locate the row** containing "Quick Setup Wizard"
2. **Identify the Linear cell** (last `<td>` in that row)
3. **Use surgical replacement**:

```
selection_with_ellipsis: "<td>Quick Setup Wizard</td>...<td></td>\n</tr>"
new_str: "<td>Quick Setup Wizard</td>...<td>SAP-45</td>\n</tr>"
```

Or more targeted (just the cell):
```
selection_with_ellipsis: "Quick Setup Wizard</td>\n<td>Figma</td>...<td></td>\n</tr>"
new_str: "Quick Setup Wizard</td>\n<td>Figma</td>...<td>SAP-45</td>\n</tr>"
```

### Preserving Format

- Keep all existing attributes (`color`, `width`, etc.)
- Maintain exact whitespace/newlines
- Don't modify cells you're not updating

---

## Coverage Reporting

### Calculating Coverage

For each project table:
- **Total items**: Count of data rows (excluding header)
- **Linked items**: Rows where Linear column is non-empty
- **Coverage %**: (linked / total) × 100

### Report Format

```markdown
# Coverage Report

## Summary
- **Total Items:** 45
- **Linked to Linear:** 12
- **Missing Links:** 33
- **Coverage:** 27%

## By Project

| Project | Total | Linked | Missing | Coverage |
|---------|-------|--------|---------|----------|
| P1 | 10 | 3 | 7 | 30% |
| P2 | 8 | 2 | 6 | 25% |

## Missing Links

### P1: Onboarding
- [ ] Quick Setup Wizard
- [ ] API Key Generation
```

---

## Common Patterns

### Finding Unlinked Items

Look for rows where the Linear column is empty:
```xml
<td></td>
</tr>
```

Or contains only whitespace.

### Matching Linear Issues to Items

When matching, consider:
1. **Exact match**: Issue title = Item name
2. **Contains match**: Issue title contains Item name
3. **Description match**: Issue description references Item
4. **Epic relationship**: Issue is child of epic for this project

### Handling Ambiguity

If multiple Linear issues could match an item:
1. Present options to user
2. Let user choose the correct mapping
3. Never auto-link ambiguous matches

---

## MCP Tool Reference

### Fetching Pages

```
mcp__notion__notion-fetch
- id: "2bc60133b83f815ab903cf4e6db2c93b" (page ID or URL)
```

### Updating Pages

```
mcp__notion__notion-update-page
- page_id: "2bc60133b83f815ab903cf4e6db2c93b"
- command: "replace_content_range"
- selection_with_ellipsis: "start text...end text"
- new_str: "replacement content"
```

### Linear Issues

```
mcp__linear-server__list_issues
- team: "Sapiom"
- limit: 100

mcp__linear-server__get_issue
- id: "SAP-123"
```

---

## Default Values

- **Project Plan Page ID**: `2bc60133b83f815ab903cf4e6db2c93b`
- **Team**: Sapiom
- **Standard columns**: Item, Source, Notes, Milestone, Linear

---

## Error Handling

### If table structure is unexpected
- Report the issue to user
- Show what was found vs. expected
- Don't attempt to modify

### If Linear ID is invalid
- Verify with `get_issue` before linking
- Report invalid IDs to user

### If update fails
- Re-fetch page to check current state
- Report what went wrong
- Don't retry without user confirmation
