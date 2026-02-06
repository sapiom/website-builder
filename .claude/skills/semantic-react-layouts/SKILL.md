---
name: semantic-react-layouts
description: Use when building React components that need semantic HTML structure, have excessive div nesting (3+ levels), or require layout utilities instead of manual flexbox - includes semantic element selection (main/article/section/nav/aside/header/footer), Row/Column/Center/Stack utilities, component organization patterns, and CSS inheritance optimization with theme variables
---

# Semantic React Layouts

## Overview

Create accessible, readable React components using semantic HTML and layout utilities instead of generic divs and manual flexbox. Components should read like English through proper HTML elements and utility composition.

## Prerequisites

This skill references layout utilities (Row, Column, Center, Stack) that should be implemented at `frontend/components/ui/layout/`. If they don't exist yet, implement them based on the API patterns in [reference/layout-utilities.md](reference/layout-utilities.md).

## When to Use

**Required for:**
- Building new page layouts or complex components
- Refactoring components with 3+ nested divs without semantic meaning
- Creating user-facing UI (strict semantic HTML)

**Recommended for:**
- Component file organization (when file becomes hard to navigate)
- CSS inheritance optimization (reducing Tailwind class chains)

**Skip for:**
- Simple presentational components (<10 lines, clear structure)
- Third-party component wrappers where structure is fixed
- Server components with specific SSR requirements

## Core Patterns (Mandatory)

### 1. Semantic HTML Selection

**Decision Tree:**

```
Is this the page's primary content?
  → YES: Use <main>

Is this supplementary/tangential content?
  → YES: Use <aside>

Is this a navigation menu?
  → YES: Use <nav>

Is this page/section metadata (title, author, date)?
  → YES: Use <header>

Is this page/section conclusion (tags, copyright, footnotes)?
  → YES: Use <footer>

Is this standalone content (blog post, product card, comment)?
  → YES: Use <article>

Is this thematic grouping within the page?
  → YES: Use <section>

None of the above?
  → Use <div> (but question if you need the wrapper at all)
```

**Quick Reference:**

| Element | Use When | Example |
|---------|----------|---------|
| `<main>` | Page's primary content (once per page) | Dashboard content area, blog post page |
| `<article>` | Self-contained content | Blog post, product card, comment |
| `<section>` | Thematic grouping with heading | "About" section, "Features" section |
| `<aside>` | Supplementary content | Sidebar, "Related articles", callout boxes |
| `<header>` | Introductory metadata | Page title + breadcrumbs, article author + date |
| `<footer>` | Concluding metadata | Tags, copyright, article footnotes |
| `<nav>` | Navigation links | Main menu, pagination, breadcrumbs |

### 2. Layout Utilities (Mandatory)

**Replace manual flexbox with utilities:**

```tsx
// ❌ Manual flexbox
<div className="flex items-center justify-center gap-4">
  <Button>Left</Button>
  <Button>Right</Button>
</div>

// ✅ Row utility
<Row x="center" y="center" gap={4}>
  <Button>Left</Button>
  <Button>Right</Button>
</Row>
```

**Available utilities:**
- `<Row>` - Horizontal flex (flex-row)
- `<Column>` - Vertical flex (flex-col)
- `<Center>` - Center both axes
- `<Stack>` - Vertical stack with spacing

**Props:**
- `x`: Horizontal alignment (start, center, end, between, around)
- `y`: Vertical alignment (start, center, end, stretch)
- `gap`: Spacing (1-12)
- `wrap`: Flex wrap behavior
- `reverse`: Reverse direction

See [reference/layout-utilities.md](reference/layout-utilities.md) for complete API.

### 3. Combining Semantic HTML + Utilities

```tsx
// ✅ Semantic + utilities
<article>
  <header>
    <Row y="center" gap={3}>
      <Avatar />
      <Column gap={1}>
        <h2>Jane Smith</h2>
        <p className="text-muted-foreground">Jan 15, 2024</p>
      </Column>
    </Row>
  </header>

  <section>
    <p>Article content...</p>
  </section>

  <footer>
    <Row gap={2}>
      <Badge>React</Badge>
      <Badge>TypeScript</Badge>
    </Row>
  </footer>
</article>
```

## Recommended Patterns

### 4. Component Organization

**File structure with headers:**

```tsx
// ============================================================================
// Types
// ============================================================================
interface UserProfileProps { ... }

// ============================================================================
// Main Component
// ============================================================================
export function UserProfile({ user }: UserProfileProps) {
  return (
    <main>
      <ProfileHeader user={user} />
      <ProfileContent user={user} />
    </main>
  );
}

// ============================================================================
// Sub-components
// ============================================================================
function ProfileHeader({ user }) { ... }
function ProfileContent({ user }) { ... }

// ============================================================================
// Helpers
// ============================================================================
function formatUserDate(date: string) { ... }
```

**When to split to separate files:**
1. Component actually used in multiple places right now
2. Low-level UI component (use shadcn/ui for these)
3. File exceeds 300 lines with significant complexity

See [reference/component-organization.md](reference/component-organization.md) for detailed guidance.

### 5. CSS Inheritance

**Push styles up the tree:**

```tsx
// ❌ Repeating text color
<div>
  <h1 className="text-foreground">Title</h1>
  <p className="text-foreground">Content</p>
  <span className="text-foreground">More</span>
</div>

// ✅ Inherit from parent
<div className="text-foreground">
  <h1>Title</h1>
  <p>Content</p>
  <span>More</span>
</div>
```

**Always use theme variables:**
- `text-foreground`, `text-muted-foreground` (not `text-gray-500`)
- `bg-background`, `bg-card` (not `bg-white`)
- `border-border` (not `border-gray-200`)

See [reference/css-inheritance.md](reference/css-inheritance.md) for optimization patterns.

## Examples

### Before (Baseline Failures)

```tsx
// ❌ All the anti-patterns
<div className="container mx-auto px-4 py-8">
  <div className="max-w-4xl mx-auto">
    <h1>How to Build Better APIs</h1>

    <div className="flex items-center gap-3 mb-8">
      <Avatar />
      <div>
        <p className="font-medium text-foreground">Jane Smith</p>
        <p className="text-sm text-muted-foreground">Jan 15, 2024</p>
      </div>
    </div>

    <div className="flex gap-8">
      <article>
        <p className="text-foreground">Content...</p>
        <div className="flex gap-2">
          <Badge>React</Badge>
          <Badge>TypeScript</Badge>
        </div>
      </article>

      <aside>
        <h2>Related Articles</h2>
        <div>Links...</div>
      </aside>
    </div>
  </div>
</div>
```

**Issues:**
1. Outer `<div>` should be `<main>`
2. Author section should be `<header>` within `<article>`
3. Tags should be in `<footer>` within `<article>`
4. Manual flexbox everywhere (not using Row/Column)
5. Repeating text colors

### After (With Skill)

```tsx
// ✅ Semantic + utilities + inheritance
<main className="container mx-auto px-4 py-8 text-foreground">
  <div className="max-w-4xl mx-auto">
    <h1>How to Build Better APIs</h1>

    <Row gap={8} className="mt-8 flex-wrap">
      <article className="flex-1 min-w-0">
        <header>
          <Row y="center" gap={3} className="mb-8">
            <Avatar />
            <Column gap={1}>
              <p className="font-medium">Jane Smith</p>
              <p className="text-sm text-muted-foreground">Jan 15, 2024</p>
            </Column>
          </Row>
        </header>

        <section className="prose prose-lg mb-8">
          <p>Content...</p>
        </section>

        <footer>
          <Row gap={2}>
            <Badge>React</Badge>
            <Badge>TypeScript</Badge>
          </Row>
        </footer>
      </article>

      <aside className="w-64">
        <h2 className="text-xl font-semibold mb-4">Related Articles</h2>
        <Column gap={4}>
          {/* Article links */}
        </Column>
      </aside>
    </Row>
  </div>
</main>
```

**Improvements:**
1. `<main>` landmark for page content ✓
2. `<article>` properly structured with header/section/footer ✓
3. Row/Column utilities replace manual flexbox ✓
4. CSS inheritance (`text-foreground` on main) ✓
5. Semantic HTML throughout ✓

## Common Mistakes

| Mistake | Why Wrong | Fix |
|---------|-----------|-----|
| Using `<div>` for page content | No landmark for screen readers | Use `<main>` |
| Manual `flex items-center` | Verbose, not semantic | Use `<Row y="center">` |
| `<div>` for navigation | Screen readers can't find nav | Use `<nav>` |
| Repeating `text-foreground` | Wasteful, harder to maintain | Push to parent |
| `<div>` for blog post | Not self-contained semantically | Use `<article>` |
| Extra wrapper divs | Increases nesting unnecessarily | Remove or use semantic element |

## Accessibility Benefits

**Why this matters:**

1. **Screen readers navigate by landmarks** - `<main>`, `<nav>`, `<aside>` let users jump to content
2. **Headings create document outline** - `<h1>`-`<h6>` in proper hierarchy
3. **Article boundaries** - `<article>` marks independent content
4. **Better SEO** - Search engines understand semantic structure
5. **Keyboard navigation** - Proper landmarks enable skip links

## Reference Documentation

For deeper guidance:
- [Semantic HTML Guide](reference/semantic-html-guide.md) - Complete element reference
- [Layout Utilities](reference/layout-utilities.md) - Row/Column/Center/Stack API
- [Component Organization](reference/component-organization.md) - File structure, splitting criteria
- [CSS Inheritance](reference/css-inheritance.md) - Theme variables, optimization patterns

## Quick Checklist

Before finishing a component:

- [ ] Page content wrapped in `<main>`?
- [ ] Used semantic elements where appropriate (article, aside, nav, header, footer)?
- [ ] Using Row/Column/Center utilities instead of manual flexbox?
- [ ] Text colors pushed up the tree where possible?
- [ ] Only using theme variables (no hardcoded colors)?
- [ ] Component split logically with section headers (if >100 lines)?
