# Component Organization

Guide for structuring React component files following locality of behavior principles.

## Core Principle: Locality of Behavior

**Related code stays together.** Co-locate types, components, and helpers in the same file until there's a concrete reason to split.

### Why Locality Matters

**Benefits:**
- **Faster navigation** - Everything you need is in one place
- **Better context** - See related code together
- **Easier refactoring** - Move one file, not five
- **Less cognitive load** - No hunting across directories

**Anti-pattern:**
```
components/
  UserProfile/
    types.ts          # ❌ Premature abstraction
    UserProfile.tsx
    ProfileHeader.tsx # ❌ Not reused elsewhere
    ProfileContent.tsx
    ProfileFooter.tsx
    helpers.ts
    constants.ts
```

**Better:**
```
components/
  UserProfile.tsx    # ✅ Everything in one place
```

---

## File Structure with Section Headers

Use comment headers to organize code within a single file.

### Standard Template

```tsx
// ============================================================================
// Imports
// ============================================================================
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Row, Column } from '@/components/ui/layout';

// ============================================================================
// Types
// ============================================================================
interface UserProfileProps {
  user: User;
  onEdit?: () => void;
}

interface ProfileSection {
  title: string;
  content: string;
}

// ============================================================================
// Constants
// ============================================================================
const DEFAULT_AVATAR = '/default-avatar.png';
const MAX_BIO_LENGTH = 500;

// ============================================================================
// Main Component
// ============================================================================
export function UserProfile({ user, onEdit }: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <main>
      <ProfileHeader user={user} onEdit={onEdit} />
      <ProfileContent user={user} />
      <ProfileFooter user={user} />
    </main>
  );
}

// ============================================================================
// Sub-components
// ============================================================================
function ProfileHeader({ user, onEdit }: { user: User; onEdit?: () => void }) {
  return (
    <header>
      <Row y="center" x="between">
        <h1>{user.name}</h1>
        {onEdit && <Button onClick={onEdit}>Edit</Button>}
      </Row>
    </header>
  );
}

function ProfileContent({ user }: { user: User }) {
  return (
    <section>
      <p>{user.bio}</p>
    </section>
  );
}

function ProfileFooter({ user }: { user: User }) {
  return (
    <footer>
      <Row gap={2}>
        {user.tags.map(tag => <Badge key={tag}>{tag}</Badge>)}
      </Row>
    </footer>
  );
}

// ============================================================================
// Helpers
// ============================================================================
function formatUserDate(date: string): string {
  return new Date(date).toLocaleDateString();
}

function truncateBio(bio: string, maxLength: number): string {
  if (bio.length <= maxLength) return bio;
  return bio.slice(0, maxLength) + '...';
}
```

### Section Order

1. **Imports** - External, then internal
2. **Types** - Interfaces and types used in file
3. **Constants** - File-level constants
4. **Main Component** - The exported component
5. **Sub-components** - Components used only in this file
6. **Helpers** - Pure utility functions

---

## When to Split Components

### ❌ Don't Split When:

1. **Component used only here** - Keep as sub-component
2. **Tight coupling** - Component depends heavily on parent state
3. **Small component** - <50 lines, simple logic
4. **Early in development** - Wait until patterns emerge

```tsx
// ❌ DON'T create separate file for this
// components/UserAvatar.tsx
export function UserAvatar({ user }) {
  return <Avatar src={user.avatar} alt={user.name} />;
}

// ✅ DO keep as sub-component
function UserAvatar({ user }: { user: User }) {
  return <Avatar src={user.avatar} alt={user.name} />;
}
```

### ✅ Do Split When:

1. **Actually used in 2+ files right now** (not "might be used")
2. **Low-level UI component** - Consider shadcn/ui first
3. **File exceeds 300 lines** with significant complexity
4. **Component has substantial independent state/logic**

```tsx
// ✅ DO create separate file - used in multiple places
// components/DataTable.tsx
export function DataTable<T>({ data, columns }) {
  // 150 lines of complex table logic
}

// Then use it:
// components/UsersPage.tsx
import { DataTable } from '@/components/DataTable';

export function UsersPage() {
  return <DataTable data={users} columns={userColumns} />;
}
```

---

## Real-World Examples

### Example 1: Blog Post Component (Single File)

```tsx
// components/BlogPost.tsx

// ============================================================================
// Types
// ============================================================================
interface BlogPostProps {
  post: Post;
  relatedPosts?: Post[];
}

interface Post {
  id: string;
  title: string;
  author: Author;
  publishedAt: string;
  content: string;
  tags: string[];
}

// ============================================================================
// Main Component
// ============================================================================
export function BlogPost({ post, relatedPosts }: BlogPostProps) {
  return (
    <Row gap={8} className="max-w-6xl mx-auto flex-wrap">
      <article className="flex-1 min-w-0">
        <PostHeader post={post} />
        <PostContent content={post.content} />
        <PostFooter tags={post.tags} />
      </article>

      {relatedPosts && (
        <aside className="w-64">
          <RelatedPosts posts={relatedPosts} />
        </aside>
      )}
    </Row>
  );
}

// ============================================================================
// Sub-components
// ============================================================================
function PostHeader({ post }: { post: Post }) {
  return (
    <header>
      <h1 className="text-4xl font-bold mb-6">{post.title}</h1>
      <Row y="center" gap={3}>
        <Avatar src={post.author.avatar} />
        <Column gap={1}>
          <p className="font-semibold">{post.author.name}</p>
          <time className="text-sm text-muted-foreground">
            {formatDate(post.publishedAt)}
          </time>
        </Column>
      </Row>
    </header>
  );
}

function PostContent({ content }: { content: string }) {
  return (
    <section className="prose prose-lg max-w-none my-8">
      {content}
    </section>
  );
}

function PostFooter({ tags }: { tags: string[] }) {
  return (
    <footer>
      <Row gap={2} wrap>
        {tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
      </Row>
    </footer>
  );
}

function RelatedPosts({ posts }: { posts: Post[] }) {
  return (
    <>
      <h2 className="text-xl font-semibold mb-4">Related Articles</h2>
      <Column gap={4}>
        {posts.map(post => (
          <Card key={post.id}>
            <CardContent className="p-4">
              <Link href={`/blog/${post.id}`} className="hover:underline">
                {post.title}
              </Link>
            </CardContent>
          </Card>
        ))}
      </Column>
    </>
  );
}

// ============================================================================
// Helpers
// ============================================================================
function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
```

**Why single file?**
- PostHeader, PostContent, PostFooter only used here
- All sub-components tightly coupled to Post type
- File is ~100 lines, manageable size
- Can navigate entire component in one view

---

### Example 2: When to Split

```tsx
// ❌ BEFORE: Everything in one file (500+ lines, hard to navigate)
// components/Dashboard.tsx

export function Dashboard() {
  // 100 lines of dashboard logic
}

function TransactionTable({ transactions }) {
  // 200 lines of complex table with sorting, filtering, pagination
}

function TransactionChart({ data }) {
  // 150 lines of chart logic with D3.js
}

// ❌ Problems:
// - File too large (500+ lines)
// - TransactionTable/Chart are complex, independent components
// - Could be reused in reports page
```

```tsx
// ✅ AFTER: Split into focused files

// components/Dashboard.tsx (main component)
import { TransactionTable } from './TransactionTable';
import { TransactionChart } from './TransactionChart';

export function Dashboard() {
  const { transactions, isLoading } = useTransactions();

  return (
    <main>
      <header>
        <h1>Dashboard</h1>
      </header>

      <section>
        <TransactionChart data={transactions} />
      </section>

      <section>
        <TransactionTable transactions={transactions} loading={isLoading} />
      </section>
    </main>
  );
}

// components/TransactionTable.tsx (200 lines)
export function TransactionTable({ transactions, loading }) {
  // Complex table logic
}

// components/TransactionChart.tsx (150 lines)
export function TransactionChart({ data }) {
  // Complex chart logic
}
```

**Why split?**
- Each file focused on one concern
- TransactionTable/Chart are substantial (150-200 lines each)
- Could be reused in reports page
- Easier to test in isolation

---

## File Size Guidelines

| Lines | Action |
|-------|--------|
| 0-100 | Perfect - keep in one file |
| 100-200 | Fine - consider organization headers |
| 200-300 | Watch - evaluate if sub-components could split |
| 300-500 | Review - likely should split complex sub-components |
| 500+ | Refactor - definitely split |

**But consider complexity, not just lines:**
- 200 lines of simple JSX? Fine.
- 200 lines with complex state machines? Consider splitting.

---

## Directory Organization

### Flat Structure (Preferred for Most Projects)

```
components/
  auth/
    LoginForm.tsx
    SignupForm.tsx
    ForgotPasswordForm.tsx
  dashboard/
    Dashboard.tsx
    DashboardStats.tsx
  organization/
    MembersList.tsx
    InviteUserModal.tsx
  ui/
    button.tsx
    card.tsx
    dialog.tsx
```

**Benefits:**
- Easy to find files (one level deep)
- Clear domain boundaries
- No decision paralysis about nesting

### When to Add Subdirectories

Only when domain has 10+ components:

```
components/
  transactions/
    TransactionList.tsx
    TransactionDetail.tsx
    TransactionFilters.tsx
    TransactionExport.tsx
    TransactionChart.tsx
    filters/              # ✅ Subdirectory for 5+ filter components
      DateFilter.tsx
      AmountFilter.tsx
      StatusFilter.tsx
      CategoryFilter.tsx
      MerchantFilter.tsx
```

---

## Naming Conventions

### Component Files

- **Custom components:** `PascalCase.tsx` (e.g., `UserProfile.tsx`)
- **UI components:** `kebab-case.tsx` (e.g., `button.tsx`)
- **Pages:** `page.tsx` (Next.js convention)

### Exports

**Always use named exports** (except Next.js special files):

```tsx
// ✅ Named export
export function UserProfile() { ... }

// Import
import { UserProfile } from '@/components/UserProfile';
```

```tsx
// ❌ Default export (avoid)
export default function UserProfile() { ... }

// Import (name can be anything - bad!)
import WhateverName from '@/components/UserProfile';
```

---

## Common Mistakes

### Mistake 1: Premature File Splitting

```tsx
// ❌ Creating files before they're reused
components/
  UserProfile/
    UserProfile.tsx
    ProfileHeader.tsx    # Only used in UserProfile
    ProfileContent.tsx   # Only used in UserProfile
    ProfileFooter.tsx    # Only used in UserProfile
```

**Fix:** Keep in one file until actually reused elsewhere.

### Mistake 2: Missing Section Headers

```tsx
// ❌ Hard to navigate
interface Props { ... }
function Component() { ... }
function SubComponent1() { ... }
const CONSTANT = 'value';
function SubComponent2() { ... }
function helper() { ... }
```

**Fix:** Add section headers for organization.

### Mistake 3: Over-Nesting Directories

```tsx
// ❌ Too deep
components/
  features/
    user/
      profile/
        components/
          header/
            ProfileHeader.tsx
```

**Fix:** Flatten to `components/UserProfile.tsx` or `components/user/ProfileHeader.tsx`.

---

## Quick Decision Tree

```
Should I split this component to a separate file?

  Is it used in 2+ files RIGHT NOW?
    YES → Split
    NO ↓

  Is it >300 lines with complex logic?
    YES → Split
    NO ↓

  Is it a low-level UI primitive?
    YES → Use shadcn/ui (don't create)
    NO ↓

  Keep as sub-component in same file
```

---

## Summary

**Default:** Keep related code together in one file with section headers.

**Split only when:**
1. Component actually reused (not "might be reused")
2. File exceeds 300 lines with complexity
3. Component has independent, substantial logic

**Remember:** Premature abstraction is worse than duplication. Wait for patterns to emerge.
