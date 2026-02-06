# Layout Utilities API

Complete reference for Row, Column, Center, and Stack layout utility components.

## Import

```tsx
import { Row, Column, Center, Stack } from '@/components/ui/layout';
```

## Row Component

Horizontal flexbox container (flex-row).

### Props

```tsx
interface RowProps {
  x?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  y?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  gap?: number; // 0-12 (maps to Tailwind spacing scale)
  wrap?: boolean | 'reverse';
  reverse?: boolean;
  className?: string;
  children?: React.ReactNode;
}
```

### Alignment Options

**x (justify-content):**
- `start` - Items at start (default)
- `center` - Items centered horizontally
- `end` - Items at end
- `between` - Space between items
- `around` - Space around items
- `evenly` - Equal space between items

**y (align-items):**
- `start` - Items at top
- `center` - Items centered vertically
- `end` - Items at bottom
- `stretch` - Items fill height (default)
- `baseline` - Items aligned by text baseline

### Examples

```tsx
// Basic horizontal layout
<Row gap={4}>
  <Button>One</Button>
  <Button>Two</Button>
</Row>

// Centered content
<Row x="center" y="center" gap={3}>
  <Avatar />
  <span>Username</span>
</Row>

// Space between with alignment
<Row x="between" y="center">
  <h1>Title</h1>
  <Button>Action</Button>
</Row>

// Wrapping row
<Row wrap gap={2}>
  <Badge>Tag 1</Badge>
  <Badge>Tag 2</Badge>
  <Badge>Tag 3</Badge>
</Row>

// Reverse direction
<Row reverse gap={4}>
  <Button>First (appears right)</Button>
  <Button>Second (appears left)</Button>
</Row>
```

### Common Patterns

**Header with title and actions:**
```tsx
<Row x="between" y="center">
  <h1>Page Title</h1>
  <Row gap={2}>
    <Button variant="outline">Cancel</Button>
    <Button>Save</Button>
  </Row>
</Row>
```

**Avatar with name and metadata:**
```tsx
<Row y="center" gap={3}>
  <Avatar src={user.avatar} />
  <Column gap={1}>
    <p className="font-semibold">{user.name}</p>
    <p className="text-sm text-muted-foreground">{user.email}</p>
  </Column>
</Row>
```

**Inline form fields:**
```tsx
<Row gap={3} wrap>
  <Input placeholder="First name" className="flex-1" />
  <Input placeholder="Last name" className="flex-1" />
  <Button>Submit</Button>
</Row>
```

---

## Column Component

Vertical flexbox container (flex-col).

### Props

```tsx
interface ColumnProps {
  x?: 'start' | 'center' | 'end' | 'stretch';
  y?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  gap?: number; // 0-12
  wrap?: boolean | 'reverse';
  reverse?: boolean;
  className?: string;
  children?: React.ReactNode;
}
```

### Alignment Options

**x (align-items):**
- `start` - Items at left
- `center` - Items centered horizontally
- `end` - Items at right
- `stretch` - Items fill width (default)

**y (justify-content):**
- `start` - Items at top (default)
- `center` - Items centered vertically
- `end` - Items at bottom
- `between` - Space between items
- `around` - Space around items
- `evenly` - Equal space between items

### Examples

```tsx
// Basic vertical stack
<Column gap={4}>
  <Input />
  <Input />
  <Button>Submit</Button>
</Column>

// Centered content
<Column x="center" y="center" gap={2}>
  <Icon />
  <h2>Empty State</h2>
  <p>No items found</p>
</Column>

// Sidebar navigation
<Column gap={1}>
  <Link href="/dashboard">Dashboard</Link>
  <Link href="/settings">Settings</Link>
  <Link href="/profile">Profile</Link>
</Column>

// Full-height with space between
<Column y="between" className="h-screen">
  <header>Header</header>
  <main>Content</main>
  <footer>Footer</footer>
</Column>
```

### Common Patterns

**Form layout:**
```tsx
<Column gap={4}>
  <Column gap={2}>
    <Label>Email</Label>
    <Input type="email" />
  </Column>

  <Column gap={2}>
    <Label>Password</Label>
    <Input type="password" />
  </Column>

  <Button>Sign In</Button>
</Column>
```

**Card content:**
```tsx
<Card>
  <CardContent>
    <Column gap={3}>
      <h3>Card Title</h3>
      <p>Card description text</p>
      <Button>Action</Button>
    </Column>
  </CardContent>
</Card>
```

**Sidebar with sections:**
```tsx
<aside className="w-64">
  <Column gap={6}>
    <section>
      <h2>Section 1</h2>
      <Column gap={2}>
        <Link>Item 1</Link>
        <Link>Item 2</Link>
      </Column>
    </section>

    <section>
      <h2>Section 2</h2>
      <Column gap={2}>
        <Link>Item 3</Link>
        <Link>Item 4</Link>
      </Column>
    </section>
  </Column>
</aside>
```

---

## Center Component

Simplified component that centers content on both axes.

### Props

```tsx
interface CenterProps {
  className?: string;
  children?: React.ReactNode;
}
```

### Examples

```tsx
// Loading state
<Center className="h-screen">
  <Spinner />
</Center>

// Empty state
<Center className="h-64">
  <Column x="center" gap={3}>
    <EmptyIcon className="h-12 w-12 text-muted-foreground" />
    <h3>No results found</h3>
    <Button>Create New</Button>
  </Column>
</Center>

// Modal content centered in viewport
<Center className="fixed inset-0 bg-black/50">
  <Dialog />
</Center>
```

### When to Use

**Use Center when:**
- Content should be perfectly centered
- Full-screen loading states
- Empty states in bounded containers
- Modals/overlays

**Don't use Center when:**
- You need different x/y alignment (use Row/Column)
- Content should start at top/left (use Column/Row with specific alignment)

---

## Stack Component

Vertical stack with consistent spacing (shorthand for Column with gap).

### Props

```tsx
interface StackProps {
  gap?: number; // Default: 4
  className?: string;
  children?: React.ReactNode;
}
```

### Examples

```tsx
// Simple stack with default spacing
<Stack>
  <h1>Title</h1>
  <p>Description</p>
  <Button>Action</Button>
</Stack>

// Custom spacing
<Stack gap={8}>
  <section>Section 1</section>
  <section>Section 2</section>
</Stack>
```

### When to Use

Stack is a convenience wrapper. Use when:
- Vertical layout with consistent spacing
- No alignment customization needed
- Want terser syntax

Otherwise use Column for full control.

---

## Gap Spacing Scale

The `gap` prop maps to Tailwind's spacing scale:

| Gap | Tailwind | Pixels | Use Case |
|-----|----------|--------|----------|
| 0 | gap-0 | 0px | No spacing |
| 1 | gap-1 | 4px | Tight spacing (inline elements) |
| 2 | gap-2 | 8px | Form label + input |
| 3 | gap-3 | 12px | Related items (avatar + name) |
| 4 | gap-4 | 16px | Default spacing (form fields) |
| 6 | gap-6 | 24px | Section spacing |
| 8 | gap-8 | 32px | Large section spacing |
| 12 | gap-12 | 48px | Major section breaks |

---

## Combining with Semantic HTML

```tsx
// Article with semantic structure + utilities
<article>
  <header>
    <Row y="center" gap={3}>
      <Avatar />
      <Column gap={1}>
        <h2>Author Name</h2>
        <time>Date</time>
      </Column>
    </Row>
  </header>

  <section>
    <Column gap={4}>
      <p>Paragraph 1</p>
      <p>Paragraph 2</p>
    </Column>
  </section>

  <footer>
    <Row gap={2}>
      <Badge>Tag 1</Badge>
      <Badge>Tag 2</Badge>
    </Row>
  </footer>
</article>
```

---

## Migration from Manual Flexbox

### Before (Manual Flexbox)

```tsx
<div className="flex items-center justify-between gap-4">
  <h1>Title</h1>
  <Button>Action</Button>
</div>
```

### After (Row Utility)

```tsx
<Row x="between" y="center" gap={4}>
  <h1>Title</h1>
  <Button>Action</Button>
</Row>
```

### Benefits

1. **More readable** - `x="between" y="center"` is clearer than `justify-between items-center`
2. **Less Tailwind** - Fewer classes to remember
3. **Consistent** - Spacing scale enforced
4. **Type-safe** - Props are typed, catch errors early

---

## Common Patterns Cheat Sheet

```tsx
// Header with title and actions
<Row x="between" y="center">
  <h1>Title</h1>
  <Button>Action</Button>
</Row>

// Avatar with text
<Row y="center" gap={3}>
  <Avatar />
  <span>Name</span>
</Row>

// Form fields
<Column gap={4}>
  <Input />
  <Input />
  <Button>Submit</Button>
</Column>

// Tags/badges
<Row gap={2} wrap>
  <Badge>Tag 1</Badge>
  <Badge>Tag 2</Badge>
</Row>

// Sidebar navigation
<Column gap={1}>
  <Link>Dashboard</Link>
  <Link>Settings</Link>
</Column>

// Empty state
<Center className="h-64">
  <Column x="center" gap={3}>
    <Icon />
    <h3>Empty</h3>
  </Column>
</Center>
```

---

## Advanced: Responsive Utilities

You can still use Tailwind responsive modifiers:

```tsx
// Stack on mobile, row on desktop
<Row className="flex-col md:flex-row" gap={4}>
  <div>Item 1</div>
  <div>Item 2</div>
</Row>

// Different gaps at different breakpoints
<Row gap={2} className="md:gap-4 lg:gap-6">
  <div>Item 1</div>
  <div>Item 2</div>
</Row>
```

---

## When NOT to Use Utilities

**Don't use when:**

1. **Grid layouts** - Use Tailwind grid classes directly
2. **Absolute positioning** - Use Tailwind positioning
3. **Complex responsive** - Use Tailwind responsive classes
4. **One-off layouts** - Simple flex classes are fine

```tsx
// ✅ Good use of grid (not Row/Column)
<div className="grid grid-cols-3 gap-4">
  <Card />
  <Card />
  <Card />
</div>

// ✅ Good use of absolute positioning
<div className="relative">
  <div className="absolute top-0 right-0">Badge</div>
</div>
```

The utilities are for **common flexbox patterns**, not all layout.
