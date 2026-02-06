# Semantic HTML Guide

Complete reference for choosing the right HTML element in React components.

## The Eight Semantic Elements

### `<main>` - Page's Primary Content

**Use for:** The dominant content of the page. Use once per page.

**Examples:**
- Dashboard main content area
- Blog post page wrapper
- Product listing page
- Search results page

**Structure:**
```tsx
<body>
  <header>Site header</header>
  <main>
    <!-- All page content here -->
  </main>
  <footer>Site footer</footer>
</body>
```

**Don't use for:**
- Repeated across multiple pages (use `<section>` instead)
- Content that's supplementary (use `<aside>`)
- Navigation (use `<nav>`)

---

### `<article>` - Self-Contained Content

**Use for:** Content that makes sense independently, could be syndicated.

**Examples:**
- Blog post
- Product card in a listing
- User comment
- News article
- Forum post

**Structure:**
```tsx
<article>
  <header>
    <h2>Article Title</h2>
    <p>By Author on Date</p>
  </header>

  <section>
    <p>Content...</p>
  </section>

  <footer>
    <p>Tags, share buttons</p>
  </footer>
</article>
```

**Nesting:** Can nest `<article>` inside `<article>` (e.g., blog post with comments as nested articles)

---

### `<section>` - Thematic Grouping

**Use for:** Thematic grouping of content, usually with a heading.

**Examples:**
- "About Us" section on homepage
- "Features" section on landing page
- Chapter in an article
- Tabbed content panels

**Structure:**
```tsx
<section>
  <h2>Features</h2>
  <p>Description of features...</p>
  <!-- Feature cards -->
</section>
```

**Rule:** If you can't think of a heading for it, it's probably not a `<section>`

---

### `<aside>` - Supplementary Content

**Use for:** Content tangentially related to main content.

**Examples:**
- Sidebar with "Related Articles"
- Callout boxes with tips
- Pull quotes
- Advertising
- Navigation in a sidebar

**Structure:**
```tsx
<main>
  <article>Main content</article>

  <aside>
    <h2>Related Articles</h2>
    <ul>...</ul>
  </aside>
</main>
```

**Don't confuse with:** Sidebar layout (use semantic `<aside>` for sidebar if content is supplementary, otherwise use positioned `<div>`)

---

### `<header>` - Introductory Metadata

**Use for:** Introductory content for page, section, or article.

**Examples:**
- Page title + breadcrumbs
- Article title + author + date
- Section heading + description
- Site banner (logo + nav)

**Structure:**
```tsx
<article>
  <header>
    <h1>Article Title</h1>
    <Row y="center" gap={2}>
      <Avatar src={author.avatar} />
      <div>
        <p>{author.name}</p>
        <time>{publishDate}</time>
      </div>
    </Row>
  </header>

  <section>Content...</section>
</article>
```

**Can appear multiple times:** One per `<article>`, `<section>`, or page

---

### `<footer>` - Concluding Metadata

**Use for:** Concluding content for page, section, or article.

**Examples:**
- Page footer (copyright, links)
- Article footer (tags, share buttons)
- Section footer (call-to-action)
- Comment footer (reply, like buttons)

**Structure:**
```tsx
<article>
  <header>Title + author</header>
  <section>Content...</section>

  <footer>
    <Row gap={2}>
      <Badge>React</Badge>
      <Badge>TypeScript</Badge>
    </Row>
  </footer>
</article>
```

---

### `<nav>` - Navigation Links

**Use for:** Major navigation blocks.

**Examples:**
- Main site navigation
- Breadcrumbs
- Pagination
- Table of contents
- Sidebar navigation menu

**Structure:**
```tsx
<nav aria-label="Main navigation">
  <Column gap={2}>
    <Link href="/dashboard">Dashboard</Link>
    <Link href="/settings">Settings</Link>
  </Column>
</nav>
```

**Use `aria-label`:** When multiple `<nav>` elements exist, label them

**Don't use for:**
- Every group of links (use `<ul>` for simple link lists)
- Social media links in footer (unless they're primary navigation)

---

### `<div>` - Generic Container

**Use for:** Styling/layout containers with no semantic meaning.

**Examples:**
- Wrapper for applying flexbox/grid
- Container for positioning
- Wrapper for shared styles
- Layout constraints (max-width, padding)

**When to use:**
```tsx
// ✅ Layout container - no semantic meaning
<div className="max-w-4xl mx-auto">
  <article>Content</article>
</div>

// ✅ Styling wrapper
<div className="bg-gradient-to-r from-blue-500 to-purple-500 p-8">
  <h1>Gradient background</h1>
</div>
```

**When NOT to use:**
```tsx
// ❌ This is a page's main content
<div className="main-content">
  <!-- Use <main> -->
</div>

// ❌ This is a navigation menu
<div className="navigation">
  <!-- Use <nav> -->
</div>
```

---

## Decision Flowchart

```
START: Need to wrap content
  ↓
Is this the page's main/primary content?
  YES → <main>
  NO ↓

Could this content stand alone (blog post, product, comment)?
  YES → <article>
  NO ↓

Is this a thematic section with a heading?
  YES → <section>
  NO ↓

Is this supplementary/tangential content?
  YES → <aside>
  NO ↓

Is this introductory metadata (title, author, date)?
  YES → <header>
  NO ↓

Is this concluding metadata (tags, copyright)?
  YES → <footer>
  NO ↓

Is this a navigation menu?
  YES → <nav>
  NO ↓

Pure layout/styling container?
  YES → <div>
  NO ↓

Question: Do you need this wrapper at all?
  → Consider removing it
```

## Real-World Examples

### Blog Post Page

```tsx
<main>
  <article>
    <header>
      <h1>How to Build Better APIs</h1>
      <Row y="center" gap={3}>
        <Avatar />
        <Column gap={1}>
          <p>Jane Smith</p>
          <time>Jan 15, 2024</time>
        </Column>
      </Row>
    </header>

    <section>
      <p>Article content...</p>
    </section>

    <footer>
      <Row gap={2}>
        <Badge>React</Badge>
        <Badge>APIs</Badge>
      </Row>
    </footer>
  </article>

  <aside>
    <h2>Related Articles</h2>
    <Column gap={4}>
      <article>
        <h3>REST vs GraphQL</h3>
      </article>
    </Column>
  </aside>
</main>
```

### Dashboard Layout

```tsx
<div className="flex h-screen">
  <aside>
    <nav aria-label="Main navigation">
      <Column gap={2}>
        <Link href="/dashboard">Dashboard</Link>
        <Link href="/settings">Settings</Link>
      </Column>
    </nav>
  </aside>

  <div className="flex-1 flex flex-col">
    <header>
      <h1>Dashboard</h1>
    </header>

    <main>
      {/* Page content */}
    </main>
  </div>
</div>
```

### E-commerce Product List

```tsx
<main>
  <header>
    <h1>Products</h1>
    <p>Browse our collection</p>
  </header>

  <section>
    <h2>Featured Products</h2>
    <div className="grid grid-cols-3 gap-4">
      <article>
        <h3>Product 1</h3>
        <p>$29.99</p>
      </article>
      <article>
        <h3>Product 2</h3>
        <p>$39.99</p>
      </article>
    </div>
  </section>
</main>
```

## Common Mistakes

### Mistake 1: Using `<section>` without heading

```tsx
// ❌ No heading - just use <div>
<section className="flex gap-4">
  <Button>One</Button>
  <Button>Two</Button>
</section>

// ✅ Has heading - <section> is appropriate
<section>
  <h2>Actions</h2>
  <Row gap={4}>
    <Button>One</Button>
    <Button>Two</Button>
  </Row>
</section>
```

### Mistake 2: Multiple `<main>` elements

```tsx
// ❌ Only one <main> per page
<body>
  <main>Header area</main>
  <main>Content area</main>
  <main>Footer area</main>
</body>

// ✅ One <main>, use <section> for grouping
<body>
  <header>Header area</header>
  <main>
    <section>Content area 1</section>
    <section>Content area 2</section>
  </main>
  <footer>Footer area</footer>
</body>
```

### Mistake 3: Using `<article>` for layout

```tsx
// ❌ Not self-contained content
<article className="grid grid-cols-2">
  <div>Left</div>
  <div>Right</div>
</article>

// ✅ Use <div> for pure layout
<div className="grid grid-cols-2">
  <article>Blog Post 1</article>
  <article>Blog Post 2</article>
</div>
```

## Testing Your Choices

**Ask these questions:**

1. **For `<article>`:** Could this be published on another site and still make sense?
2. **For `<section>`:** Does this have a natural heading?
3. **For `<aside>`:** If I removed this, would the main content still be complete?
4. **For `<main>`:** Is this the primary purpose of the page?
5. **For `<nav>`:** Are these primarily for navigation (not just any links)?

## Accessibility Impact

```tsx
// Screen reader announces:
// "Main landmark"
<main>

// "Navigation landmark"
<nav>

// "Complementary landmark"
<aside>

// "Article"
<article>

// "Banner landmark" (when top-level)
<header>

// "Contentinfo landmark" (when top-level)
<footer>
```

Users can press keyboard shortcuts to jump between these landmarks, making navigation much faster than tabbing through every element.
