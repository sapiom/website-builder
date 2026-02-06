# CSS Inheritance Patterns

Guide for optimizing Tailwind CSS through inheritance and theme variables.

## Core Principle: Push Styles Up the Tree

**Reduce repetition** by applying styles to parent elements and letting children inherit.

### Why Inheritance Matters

**Benefits:**
- **Fewer classes** - Reduce Tailwind class chains
- **Easier maintenance** - Change color once, not 50 times
- **Consistent theming** - Theme variables propagate automatically
- **Better performance** - Fewer classes in final bundle

---

## CSS Properties That Inherit

### Inheritable Properties

These CSS properties naturally inherit from parent to child:

- `color` (text color)
- `font-family`
- `font-size`
- `font-weight`
- `line-height`
- `letter-spacing`
- `text-align`
- `visibility`
- `cursor`

### Non-Inheritable Properties

These do NOT inherit (must be set explicitly):

- `background-color`
- `border`
- `padding`
- `margin`
- `width` / `height`
- `display`
- `position`

---

## Pattern 1: Text Color Inheritance

### Before (Repetitive)

```tsx
// ❌ Repeating text-foreground everywhere
<div>
  <h1 className="text-3xl font-bold text-foreground">Title</h1>
  <p className="text-base text-foreground">Description paragraph.</p>
  <p className="text-base text-foreground">Another paragraph.</p>
  <span className="text-sm text-foreground">Additional info</span>
</div>
```

**Problems:**
- `text-foreground` appears 4 times
- If we want to change color, update 4 places
- Verbose, hard to scan

### After (Inheritance)

```tsx
// ✅ Set once on parent
<div className="text-foreground">
  <h1 className="text-3xl font-bold">Title</h1>
  <p className="text-base">Description paragraph.</p>
  <p className="text-base">Another paragraph.</p>
  <span className="text-sm">Additional info</span>
</div>
```

**Benefits:**
- Color set once
- Children inherit automatically
- Easier to maintain

---

## Pattern 2: Muted Text Sections

```tsx
// ✅ Muted section with overrides
<section className="text-muted-foreground">
  <p>This is muted text.</p>
  <p>This is also muted.</p>
  <strong className="text-foreground">This is emphasized (overrides muted)</strong>
  <p>Back to muted.</p>
</section>
```

**Key insight:** Children can override parent's color when needed.

---

## Pattern 3: Font Family

```tsx
// ❌ Repeating font everywhere
<div>
  <h1 className="font-sans">Heading</h1>
  <p className="font-sans">Body text</p>
  <code className="font-mono">Code snippet</code>
  <p className="font-sans">More body text</p>
</div>

// ✅ Set font on parent, override when needed
<div className="font-sans">
  <h1>Heading</h1>
  <p>Body text</p>
  <code className="font-mono">Code snippet</code>
  <p>More body text</p>
</div>
```

---

## Theme Variables (Always Use These)

### Text Colors

**✅ Use theme variables:**
```tsx
<p className="text-foreground">Normal text</p>
<p className="text-muted-foreground">Muted text</p>
<p className="text-destructive">Error text</p>
<p className="text-primary">Brand text</p>
```

**❌ Don't hardcode colors:**
```tsx
<p className="text-gray-900">Normal text</p>
<p className="text-gray-500">Muted text</p>
<p className="text-red-600">Error text</p>
<p className="text-blue-600">Brand text</p>
```

**Why?** Theme variables:
- Respect dark mode automatically
- Change globally when theme updates
- Semantic naming (foreground vs gray-900)

### Background Colors

**✅ Theme variables:**
```tsx
<div className="bg-background">Page background</div>
<div className="bg-card">Card background</div>
<div className="bg-muted">Muted section</div>
<div className="bg-accent">Accent section</div>
```

**❌ Hardcoded:**
```tsx
<div className="bg-white dark:bg-gray-900">Page background</div>
<div className="bg-white dark:bg-gray-800">Card background</div>
```

### Border Colors

**✅ Theme variables:**
```tsx
<div className="border border-border">Default border</div>
<div className="border border-input">Input border</div>
```

**❌ Hardcoded:**
```tsx
<div className="border border-gray-200 dark:border-gray-700">Border</div>
```

---

## Complete Theme Variable Reference

```tsx
// Text colors
text-foreground          // Primary text color
text-muted-foreground    // Secondary/muted text
text-primary             // Brand color text
text-primary-foreground  // Text on primary background
text-destructive         // Error/danger text
text-destructive-foreground // Text on destructive background

// Background colors
bg-background            // Page background
bg-card                  // Card background
bg-muted                 // Muted section background
bg-accent                // Accent section background
bg-primary               // Brand color background
bg-destructive           // Error/danger background

// Border colors
border-border            // Default border
border-input             // Input border
border-ring              // Focus ring

// Special
text-popover-foreground  // Text in popovers
bg-popover               // Popover background
```

---

## Pattern 4: Complex Component with Inheritance

```tsx
// ✅ Optimized with inheritance
<article className="text-foreground">
  <header>
    <Row y="center" gap={3}>
      <Avatar src={author.avatar} />
      <Column gap={1}>
        <p className="font-semibold">Jane Smith</p>
        <time className="text-sm text-muted-foreground">Jan 15, 2024</time>
      </Column>
    </Row>
  </header>

  <section className="prose prose-lg">
    <p>Article content inherits text-foreground...</p>
    <p>All paragraphs get the color automatically.</p>
  </section>

  <footer className="text-muted-foreground">
    <Row gap={2}>
      <Badge>React</Badge>
      <Badge>TypeScript</Badge>
    </Row>
  </footer>
</article>
```

**Inheritance hierarchy:**
1. `article` sets `text-foreground` (black in light, white in dark)
2. `<header>` and `<section>` inherit it
3. `<time>` overrides with `text-muted-foreground`
4. `<footer>` sets section-wide `text-muted-foreground`
5. Everything responds to dark mode automatically

---

## Pattern 5: Global Text Styles

Set text color at page/layout level:

```tsx
// app/layout.tsx
<body className="text-foreground bg-background">
  {children}
</body>
```

Now all descendants inherit `text-foreground` unless overridden.

---

## Pattern 6: Semantic Color Sections

```tsx
// ✅ Semantic sections with inheritance
<main className="text-foreground">
  <section className="bg-muted text-muted-foreground p-8">
    <h2>Info Section</h2>
    <p>This entire section is muted.</p>
    <p>All text inherits muted color.</p>
  </section>

  <section className="bg-destructive text-destructive-foreground p-8">
    <h2>Error Section</h2>
    <p>Red background, white text.</p>
    <p>Everything here is destructive themed.</p>
  </section>

  <section className="bg-primary text-primary-foreground p-8">
    <h2>Brand Section</h2>
    <p>Primary brand color background.</p>
  </section>
</main>
```

---

## Common Mistakes

### Mistake 1: Over-Specifying

```tsx
// ❌ Too specific
<div className="text-foreground">
  <h1 className="text-foreground">Title</h1>
  <p className="text-foreground">Content</p>
</div>

// ✅ Let inheritance work
<div className="text-foreground">
  <h1>Title</h1>
  <p>Content</p>
</div>
```

### Mistake 2: Hardcoded Dark Mode

```tsx
// ❌ Manual dark mode
<div className="text-black dark:text-white">
  <p className="text-black dark:text-white">Text</p>
</div>

// ✅ Theme variables handle it
<div className="text-foreground">
  <p>Text</p>
</div>
```

### Mistake 3: Not Using Semantic Colors

```tsx
// ❌ Generic colors
<div className="text-gray-900">Normal</div>
<div className="text-gray-500">Muted</div>
<div className="text-red-600">Error</div>

// ✅ Semantic theme colors
<div className="text-foreground">Normal</div>
<div className="text-muted-foreground">Muted</div>
<div className="text-destructive">Error</div>
```

### Mistake 4: Repeating Font Sizes

```tsx
// ❌ Repeating font-base everywhere
<div>
  <p className="text-base text-foreground">Paragraph 1</p>
  <p className="text-base text-foreground">Paragraph 2</p>
  <p className="text-base text-foreground">Paragraph 3</p>
</div>

// ✅ Default font size + color inheritance
<div className="text-base text-foreground">
  <p>Paragraph 1</p>
  <p>Paragraph 2</p>
  <p>Paragraph 3</p>
</div>
```

---

## Dark Mode Best Practices

### Let Theme Variables Handle It

```tsx
// ✅ Works in both light and dark
<div className="bg-background text-foreground">
  <Card className="bg-card">
    <p>Automatically themed</p>
  </Card>
</div>
```

**What happens:**
- Light mode: `bg-background` = white, `text-foreground` = black
- Dark mode: `bg-background` = dark gray, `text-foreground` = white
- No conditional classes needed

### When to Use dark: Modifier

Only for **non-theme** colors:

```tsx
// ✅ Custom gradient that needs dark variant
<div className="bg-gradient-to-r from-blue-500 to-purple-500 dark:from-blue-700 dark:to-purple-700">
  <p className="text-white">Gradient</p>
</div>
```

**Rule:** If there's a theme variable, use it. Only use `dark:` for custom colors not in the theme.

---

## Optimization Checklist

Before finalizing a component:

- [ ] Text color set once on container (not repeated on children)?
- [ ] Using theme variables (not hardcoded colors)?
- [ ] Children override parent color only when necessary?
- [ ] Font family set once on container?
- [ ] No `dark:` modifiers for theme colors?
- [ ] Semantic color names (foreground, muted, destructive vs gray-900)?

---

## Real-World Example: Dashboard Card

### Before (Repetitive)

```tsx
<Card>
  <CardHeader>
    <h3 className="text-lg font-semibold text-foreground">Title</h3>
    <p className="text-sm text-muted-foreground">Description</p>
  </CardHeader>
  <CardContent>
    <p className="text-base text-foreground">Content paragraph 1</p>
    <p className="text-base text-foreground">Content paragraph 2</p>
    <div className="text-sm text-muted-foreground">
      <span className="text-sm text-muted-foreground">Label:</span>
      <span className="text-sm text-foreground">Value</span>
    </div>
  </CardContent>
</Card>
```

### After (Inheritance)

```tsx
<Card className="text-foreground">
  <CardHeader>
    <h3 className="text-lg font-semibold">Title</h3>
    <p className="text-sm text-muted-foreground">Description</p>
  </CardHeader>
  <CardContent>
    <p>Content paragraph 1</p>
    <p>Content paragraph 2</p>
    <div className="text-sm text-muted-foreground">
      <span>Label:</span>
      <span className="text-foreground">Value</span>
    </div>
  </CardContent>
</Card>
```

**Improvements:**
- `text-foreground` set once on Card
- Removed redundant `text-base` (paragraph default)
- Removed repeated `text-sm` from individual elements
- Children override color only when needed

---

## Summary

1. **Push color to parent** - Let children inherit
2. **Use theme variables** - Never hardcode colors
3. **Override selectively** - Only when child needs different color
4. **Trust inheritance** - Don't repeat what's inherited
5. **Semantic names** - `foreground` not `gray-900`
6. **Dark mode automatic** - Theme variables handle it
