---
name: shadcn-composition-patterns
description: Use when extending shadcn/ui components or building domain-specific UI - enforces compose over modify pattern to maintain shadcn update paths and prevent primitive pollution
---

# shadcn Composition Patterns

## Core Principle

**Never modify shadcn primitives. Always compose.**

Violating this for "simple features" is violating it. No exceptions.

## When to Use

**Required when:**
- Adding behavior to shadcn components (loading, confirmation, validation)
- Building domain-specific components (LoadingButton, ConfirmButton, FormField)
- Tempted to add "just one prop" to a shadcn primitive

**Why this matters:**
- Shadcn components update via `npx shadcn@latest add button` (overwrites your changes)
- Props accumulate → primitives become bloated with domain logic
- Existing violations (like `disableHoverBackground`) don't justify new ones

## The Iron Law

```
If it's in components/ui/ and came from shadcn:
  → DO NOT EDIT
  → Create wrapper instead
```

**"But I'm composing primitives inside the primitive!"**

No. Composition means creating NEW components that compose primitives. Not modifying primitives to compose other primitives internally.

- ✅ TooltipButton wraps Button + Tooltip (composition)
- ❌ Adding tooltip prop to Button that wraps with Tooltip internally (modification)

## Quick Reference

| Need | ❌ Don't Modify Primitive | ✅ Compose Instead |
|------|--------------------------|-------------------|
| Loading state | Add `isLoading` prop to Button | `<LoadingButton>` wraps Button |
| Confirmation | Add `confirmMessage` prop | `<ConfirmButton>` wraps Button + AlertDialog |
| Form integration | Add form props to Input | `<FormField>` wraps Input + Label + Error |
| Domain validation | Add validation to primitive | Domain component wraps primitive |

## Composition Pattern

```tsx
// ✅ Wrapper component (components/LoadingButton.tsx)
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

export function LoadingButton({
  isLoading,
  children,
  ...props
}: ButtonProps & { isLoading?: boolean }) {
  return (
    <Button disabled={isLoading} {...props}>
      {isLoading ? <><Spinner /><span className="opacity-0">{children}</span></> : children}
    </Button>
  );
}
```

**Why this works:**
- Primitive stays pure → safe to update via `npx shadcn@latest add`
- Domain logic lives in domain layer (LoadingButton)
- Clear hierarchy: shadcn primitives → domain wrappers → pages

## Common Rationalizations (All Wrong)

| Excuse | Reality |
|--------|---------|
| "It's just one prop" | Props accumulate. Button.tsx will become bloated domain logic container. |
| "Simpler to add it here" | Wrapper is 10 lines. Modifying primitive is technical debt. |
| "Single source of truth" | Primitive IS single source. Wrappers are composition layers. |
| "Follow existing pattern" | Existing `disableHoverBackground` is a violation, not a pattern to follow. |
| "Every button needs this" | That's what imports are for. Use LoadingButton everywhere. |
| "Centralization benefit" | Centralize in domain layer (LoadingButton), not primitives. |
| "It's just CSS, not behavior" | CSS modifications are still modifications. Poor contrast in one context? Wrapper. |
| "This is variant maintenance" | If it's poor everywhere, might be shadcn bug (verify docs first). If it's one context, wrapper. |
| "Fixing accessibility" | Accessibility fixes in specific contexts need wrappers, not primitive changes. |
| "I'm composing primitives inside" | Composition = new component wrapping primitives. Not modifying primitive to wrap internally. |
| "50+ places need it" | That's what imports are for. `import { TooltipButton }` in 50 places. |
| "Zero-boilerplate benefit" | Wrapper is zero-boilerplate too. `<TooltipButton tooltip="...">` |

## Red Flags - STOP

Before editing any file in `components/ui/`:

- "I'll add just one prop"
- "This feature is simple"
- "Existing code does this" (referring to disableHoverBackground, etc.)
- "Saves time vs creating wrapper"
- "All buttons need this feature"
- "It's just CSS" or "just styling"
- "This is variant maintenance"
- "Fixing accessibility issue"
- "I'm composing primitives inside the primitive"
- "Many places need it" or "50+ instances"
- "Zero-boilerplate" or "centralized benefit"

**All of these mean: Stop. Create wrapper component instead.**

**Only modify primitive if:**
- Fixing actual shadcn bug confirmed in official docs/issues
- Updating to match official shadcn changes after running `npx shadcn@latest add`

## Real-World Impact

**Without this skill:**
- Button.tsx grows from 80 → 200+ lines with domain props
- `npx shadcn@latest add button` breaks your app
- Domain logic scattered in UI primitives
- No clear extension points

**With this skill:**
- Primitives stay pure (80 lines, updatable)
- Domain components explicit (LoadingButton, ConfirmButton, FormField)
- Clear layering: primitives → domain → pages
- Safe to update shadcn components anytime
