---
trigger: manual
---

# Agent Guide — Table & Card Implementation

This guide defines standards for implementing **Card** and **Table** components in the IPO Agent platform, aligned with the Minimalist FinTech & AI Analytics design system. All implementations must reference `theme-guide.md` and `color-guide.md` for tokens and philosophy.

---

## 1. Card Implementation

### Card Variants & Selection

| Variant | Class Pattern | When to Use |
|---------|---------------|------------|
| `default` | `bg-card border border-border rounded-[var(--radius)]` | **Preferred default** — flat surface, thin border, no shadow |
| `outline` | `border border-border bg-transparent rounded-[var(--radius)]` | Secondary surfaces, nested cards, transparent containers |
| `elevated` | `bg-card border border-border rounded-[var(--radius)] shadow-sm` | **Use sparingly** — floating elements (modals, popovers, dropdowns) only |
| `glass` | `bg-background/80 backdrop-blur-[12px] border border-border` | **Avoid** — only for overlays on media/dynamic backgrounds with explicit justification |

> **Critical:** Never use `shadow-md`, `shadow-lg`, or `shadow-xl` on cards. If elevation is needed, `shadow-sm` is the maximum.

### Card Structure

Every card must follow this consistent structure:

```tsx
<div className="bg-card border border-border rounded-[var(--radius)]">
    {/* Optional: Card Header — only if title/action needed */}
    <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
            <IconComponent className="h-4 w-4 text-muted-foreground" />
            <h4 className="text-sm font-semibold text-foreground">Card Title</h4>
            <Badge variant="secondary" className="text-[10px] h-4">Label</Badge>
        </div>
        {/* Max one primary action — use ghost/outline variant */}
        <Button variant="ghost" size="sm">Action</Button>
    </div>

    {/* Card Body */}
    <div className="p-4">
        {children}
    </div>

    {/* Optional: Card Footer — minimal, border-separated */}
    {footer && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/30">
            <span className="text-xs text-muted-foreground">{footer}</span>
        </div>
    )}
</div>
```

### Card Body Padding Standards

| Content Type | Padding | Notes |
|-------------|---------|-------|
| Text/content only | `p-4` | Default |
| Dense data (metrics, stats) | `p-3` | Tighter for data-dense cards |
| Charts | `p-3` with 0 on chart container | Let chart fill edges |
| List/table inside card | `p-0` with `divide-y` | Header/footer handle padding |

### Card Spacing Standards

#### Spacing Between Card Sections

When a card contains multiple sections/rows, use these spacing conventions:

| Context | Tailwind Class | Usage |
|---------|---------------|-------|
| Between stacked card sections | `space-y-4` | Distinct logical groups within the same card |
| Between grouped items (dense) | `space-y-2` | Related items that belong together (e.g., key-value pairs) |
| Between items with dividers | `divide-y divide-border` | List/table rows with separator lines |
| Between inline elements | `gap-2` or `gap-3` | Flex/grid children within a row |
| Between icon and text | `gap-1.5` | Icon + label pairs in headers or list items |

```tsx
{/* Section grouping — space-y-4 for distinct blocks */}
<div className="p-4 space-y-4">
    <div className="space-y-2">
        <h4 className="text-sm font-semibold">Group A</h4>
        <p className="text-sm text-muted-foreground">Detail items...</p>
    </div>
    <div className="space-y-2">
        <h4 className="text-sm font-semibold">Group B</h4>
        <p className="text-sm text-muted-foreground">Detail items...</p>
    </div>
</div>
```

#### Gap in Card Grids

When laying out multiple cards in a grid:

| Breakpoint | Gap | Notes |
|------------|-----|-------|
| Mobile (single column) | `gap-3` | Tight for small screens |
| Tablet (2 columns) | `gap-4` | Standard gap |
| Desktop (3–4 columns) | `gap-4` or `gap-5` | Max `gap-5`; wider gaps make cards float |

```tsx
{/* Standard card grid */}
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {items.map(item => <Card key={item.id}>...</Card>)}
</div>
```

> **Rule:** Default gap for card grids is `gap-4`. Use `gap-3` for dense dashboards, `gap-5` only for spacious content views. Never exceed `gap-6`.

#### Margin Between Card and Surrounding Content

| Context | Class | Notes |
|---------|-------|-------|
| Page section wrapper | `space-y-8` or `space-y-6` | Generous whitespace between major page blocks |
| Between sidebar and main | `gap-6` (grid) | Consistent gutter between layout columns |
| Below card header | `border-b border-border` + footer border-t | Dividers, not margin, separate header/body/footer |
| Card inner top/bottom | Handled by `p-4` header/footer padding | Never add extra `mt-*`/`mb-*` inside card sections |

```tsx
{/* Page section: space-y-8 is the default for minimalist layouts */}
<div className="space-y-8">
    <PageHeader title="Dashboard" description="Overview of key metrics" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>...</Card>
        <Card>...</Card>
    </div>
</div>
```

### Card Row / List Item Pattern

For clickable rows inside cards, use this pattern — **never** alternate row colors by default; thin dividers suffice:

```tsx
<div className="divide-y divide-border">
    {items.map((item) => (
        <div
            key={item.id}
            className="flex items-center justify-between px-4 py-3 hover:bg-muted/40 transition-colors cursor-pointer"
        >
            <div className="flex items-center gap-3">
                <StatusBadge status={item.status} />
                <span className="text-sm text-foreground">{item.label}</span>
            </div>
            <span className="text-sm font-mono tabular-nums text-muted-foreground">{item.value}</span>
        </div>
    ))}
</div>
```

### Section Header (inside Card)

For card sections that need a title bar, use the flat pattern from `theme-guide.md`:

```tsx
<div className="px-3 py-2 bg-card border-b border-border">
    <h4 className="text-xs font-semibold flex items-center gap-1.5 text-foreground">
        <IconComponent className="h-3.5 w-3.5 text-muted-foreground" />
        SECTION TITLE
        <Badge variant="secondary" className="ml-auto text-[10px] h-4">Label</Badge>
    </h4>
</div>
```

---

## 2. Table Implementation

### Table Design Principles

- **Flat & minimal:** Thin borders, no alternating row colors by default, no decorative stripes.
- **Typography-driven hierarchy:** Bold headers, regular body — avoid heavy header backgrounds.
- **Single action per row:** If actions exist, use icon buttons (ghost variant) — never multiple buttons per row.
- **Responsive:** Horizontal scroll on overflow (`overflow-x-auto`), or use a card layout on mobile.

### Standard Table Component

Use the existing `@/components/ui/table.tsx` primitives. Always wrap in a card container for dashboard tables:

```tsx
<div className="bg-card border border-border rounded-[var(--radius)] overflow-hidden">
    {/* Optional: Table Header with title + actions */}
    <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-foreground">Table Title</h4>
            <Badge variant="secondary" className="text-[10px] h-4">{count} items</Badge>
        </div>
        <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7">
                <SearchIcon className="h-3.5 w-3.5" />
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7">
                <DownloadIcon className="h-3.5 w-3.5" />
            </Button>
        </div>
    </div>

    {/* Scrollable Table */}
    <div className="overflow-x-auto">
        <table className="w-full">
            <thead>
                <tr className="border-b border-border">
                    <Th>Column</Th>
                    <Th className="text-right">Value</Th>
                    <Th className="text-right">Actions</Th>
                </tr>
            </thead>
            <tbody className="divide-y divide-border">
                {rows.map((row) => (
                    <Tr key={row.id}>
                        <Td>{row.label}</Td>
                        <Td className="text-right font-mono tabular-nums">{row.value}</Td>
                        <Td className="text-right">
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                                <MoreIcon className="h-3.5 w-3.5" />
                            </Button>
                        </Td>
                    </Tr>
                ))}
            </tbody>
        </table>
    </div>

    {/* Optional: Table Footer with pagination / summary */}
    {footer && (
        <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-muted/20">
            <span className="text-xs text-muted-foreground">{footer}</span>
        </div>
    )}
</div>
```

### Table Cell Classes

Define reusable classes for consistent table cells:

```tsx
// Header cell
const Th = ({ className, children }: { className?: string; children: React.ReactNode }) => (
    <th className={`h-9 px-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider ${className ?? ''}`}>
        {children}
    </th>
);

// Data cell
const Td = ({ className, children }: { className?: string; children: React.ReactNode }) => (
    <td className={`h-10 px-3 text-sm text-foreground ${className ?? ''}`}>
        {children}
    </td>
);

// Row
const Tr = ({ className, children, onClick }: { className?: string; children: React.ReactNode; onClick?: () => void }) => (
    <tr
        className={`transition-colors ${onClick ? 'cursor-pointer hover:bg-muted/40' : ''} ${className ?? ''}`}
        onClick={onClick}
    >
        {children}
    </tr>
);
```

### Table Hover & Interaction

- **Clickable rows:** Use `hover:bg-muted/40 transition-colors cursor-pointer`
- **Non-clickable rows:** No hover effect — rely on thin `divide-y` dividers
- **Selected row:** `bg-muted/30` with left border accent via `border-l-2 border-secondary`
- **Sortable headers:** Show sort icon on hover, use `text-secondary` for active sort column

### Table Cell Alignment Standards

| Data Type | Alignment | Class |
|-----------|-----------|-------|
| Text / Labels | Left | `text-left` |
| Numbers / Metrics | Right | `text-right font-mono tabular-nums` |
| Status / Badges | Center | `text-center` |
| Actions | Right | `text-right` |
| Checkbox | Center | `text-center` |

### Table Spacing Standards

#### Column Spacing (Horizontal Gap)

Use standard cell padding (`px-3`) to create consistent column spacing — do not add extra `gap-*` or `space-x-*` on table elements. The `border-spacing` CSS property is not supported; rely on `padding` inside `<th>` and `<td>`.

| Spacing Element | Class | Notes |
|-----------------|-------|-------|
| Cell horizontal padding | `px-3` | Standard, fits most content widths |
| Cell horizontal padding (tight) | `px-2` | For dense tables with many columns |
| Cell horizontal padding (spacious) | `px-4` | For tables with few columns, or first/last cell |
| First cell left padding | `pl-4` | Aligns with card header padding (use `px-3` + `first:pl-4`) |
| Last cell right padding | `pr-4` | Aligns with card header padding (use `px-3` + `last:pr-4`) |

```tsx
{/* Standard column spacing */}
<thead>
    <tr className="border-b border-border">
        <Th className="pl-4">Name</Th>       {/* Aligns with card header */}
        <Th className="text-right">Value</Th>
        <Th className="text-right pr-4">Actions</Th>  {/* Aligns with card header */}
    </tr>
</thead>
<tbody className="divide-y divide-border">
    <Tr>
        <Td className="pl-4">{row.name}</Td>
        <Td className="text-right font-mono tabular-nums">{row.value}</Td>
        <Td className="text-right pr-4">{row.actions}</Td>
    </Tr>
</tbody>
```

Alternatively, use Tailwind's `[&_td]:px-3` / `[&_th]:px-3` utility on the `<table>` element for bulk styling.

#### Row Spacing (Vertical Gap)

Rows are separated by dividers, not margins. Keep row height compact to minimize scrolling.

| Spacing Element | Class | Notes |
|-----------------|-------|-------|
| Row divider | `divide-y divide-border` | On `<tbody>` — thin 1px separator |
| Header row bottom border | `border-b border-border` | On `<thead> <tr>` |
| Header cell height | `h-9` | Compact, for uppercase label |
| Data cell height | `h-10` | Standard, fits single-line content |
| Data cell height (compact) | `h-8` | For dense tables with many rows |
| Last row bottom border | — | No bottom border on last row; card `overflow-hidden` clips it |

```tsx
{/* Compact row variant — for high-density tables */}
<tbody className="divide-y divide-border">
    {rows.map(row => (
        <tr key={row.id} className="hover:bg-muted/40 transition-colors">
            <td className="h-8 px-2 text-sm text-foreground">{row.label}</td>
            <td className="h-8 px-2 text-right font-mono tabular-nums">{row.value}</td>
        </tr>
    ))}
</tbody>
```

> **Rule:** Default row height is `h-10` for data cells. Use `h-8` only when the table has >10 rows and space is constrained. Never use `h-12` or taller — that wastes vertical space in a minimalist layout.

#### Gap Between Table and Surrounding Elements

| Context | Class | Notes |
|---------|-------|-------|
| Table header bar to table body | — | `border-b border-border` on header, no margin needed |
| Table body to table footer | — | `border-t border-border` on footer, no margin needed |
| Between table and next section below | `space-y-6` or `space-y-8` | Page-level spacing, not table-specific |
| Wrapped card to card group gap | `gap-4` | Grid gap for card containers wrapping tables |

```tsx
{/* Table section spacing at page level */}
<div className="space-y-6">
    {/* Card-wrapped table */}
    <div className="bg-card border border-border rounded-[var(--radius)] overflow-hidden">
        {/* ... table content ... */}
    </div>

    {/* Next section — spacing handled by parent space-y-6 */}
    <div className="bg-card border border-border rounded-[var(--radius)]">
        {/* ... next card ... */}
    </div>
</div>
```

#### Minimum Column Width Guidelines

For columns with known content types, ensure adequate readability by setting minimum widths where necessary:

| Content Type | Min Width | Notes |
|-------------|-----------|-------|
| Short label (3-8 chars) | Auto | Let content determine width |
| Long text (names, descriptions) | `min-w-[120px]` or `w-1/3` | Prevent collapse on narrow viewports |
| Numeric/metric column | `min-w-[80px]` | Ensures numbers don't wrap |
| Action buttons (icon only) | `w-10` | Fixed width, center-aligned |
| Checkbox column | `w-10` | Fixed width, center-aligned |
| Status badge column | `min-w-[90px]` | Prevents badge truncation |

```tsx
<colgroup>
    <col className="min-w-[120px]" />  {/* Name column */}
    <col className="min-w-[80px]" />   {/* Value column */}
    <col className="w-10" />            {/* Actions column */}
</colgroup>
```

> **When to use `colgroup`:** Only for tables where columns may shrink too aggressively. For most tables, content-driven sizing with `px-3` padding is sufficient.

### Numeric Display in Tables

Always apply these classes to numeric cells:

```tsx
<td className="text-right font-mono tabular-nums text-foreground">
    {value}
</td>
```

Use `text-secondary` for positive growth values and `text-destructive` for negative values — **only** when the number conveys a directional signal.

### Empty State for Tables

Never show a table with zero rows and empty cells. Use the `EmptyEntity` component:

```tsx
{rows.length === 0 ? (
    <div className="p-8">
        <EmptyEntity
            icon={<InboxIcon className="h-8 w-8" />}
            title="No data"
            description="No records match the current filters."
            action={<Button variant="outline" size="sm">Clear Filters</Button>}
        />
    </div>
) : (
    <table>...</table>
)}
```

---

## 3. Color Token Usage in Cards & Tables

### Backgrounds
| Element | Token | Notes |
|---------|-------|-------|
| Card surface | `bg-card` | Default card background |
| Card hover | `hover:bg-muted/40` | For clickable rows/items |
| Table header | `bg-card` | Same as card, never a separate color |
| Alternating rows | **Avoid** | Default is off; use `divide-y` instead |
| Selected row | `bg-muted/30` + `border-l-2 border-secondary` | Subtle selection indicator |

### Borders
| Element | Token | Notes |
|---------|-------|-------|
| Card border | `border-border` | Thin 1px |
| Row divider | `divide-y divide-border` | Between rows |
| Table header bottom | `border-b border-border` | Separates header from body |
| Selected row accent | `border-l-2 border-secondary` | Left border only |

### Text
| Element | Token | Notes |
|---------|-------|-------|
| Row label | `text-foreground` | Primary text |
| Header label | `text-muted-foreground` | Uppercase, lighter |
| Metric value | `text-foreground` | Default numeric color |
| Positive delta | `text-accent` | `--color-accent` / emerald |
| Negative delta | `text-destructive` | Red |
| Placeholder/empty | `text-muted-foreground` | Empty states |

### Status Badges in Tables
Use status tokens from `color-guide.md`:
```tsx
<Badge variant="success">Active</Badge>     {/* --color-success */}
<Badge variant="warning">Pending</Badge>    {/* --color-warning */}
<Badge variant="error">Failed</Badge>       {/* --color-error */}
<Badge variant="info">In Progress</Badge>   {/* --color-info */}
```

---

## 4. Responsive Behavior

### Card Responsiveness
```tsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
    {cards.map(card => <Card key={card.id}>{card.content}</Card>)}
</div>
```

### Table Responsiveness
- **Desktop (≥768px):** Standard table with all columns visible
- **Mobile (<768px):** Either horizontal scroll (`overflow-x-auto`) or convert to card list:

```tsx
{/* Mobile: Card list */}
<div className="block md:hidden space-y-3">
    {rows.map(row => (
        <div key={row.id} className="bg-card border border-border rounded-[var(--radius)] p-3 space-y-2">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">{row.label}</span>
                <StatusBadge status={row.status} />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Value</span>
                <span className="font-mono tabular-nums text-foreground">{row.value}</span>
            </div>
        </div>
    ))}
</div>
```

---

## 5. Agent Rules for Cards & Tables

When creating or modifying card/table UI in this repository, follow these rules in order:

1. **Reuse existing primitives:** Use `@/components/ui/table.tsx`, `@/components/ui/card.tsx`, `@/components/shared/empty-entity.tsx` — do not create new primitive components unless no existing component fits.

2. **Always wrap tables in a card container.** A table must never appear as a bare `<table>` element — it must be enclosed in `bg-card border border-border rounded-[var(--radius)]`.

3. **Default to flat + border.** Cards default to `default` variant (flat surface + thin border). Use `elevated` only for floating elements (modals, popovers, dropdowns).

4. **No alternating row stripes.** Use `divide-y divide-border` for row separation. Alternating `bg-muted/20` is permitted only for very dense tables (>10 columns) and must be subtle.

5. **Numeric cells: `font-mono tabular-nums` + right-align.** Always apply these to any cell containing a number, metric, currency, or percentage.

6. **One accent color per view.** Do not combine `text-secondary` (sky) and `text-accent` (emerald) as signal colors in the same table. Pick one signal color per view/context.

7. **Status badges over colored text.** Use `<Badge variant="success|warning|error|info">` for status — not colored text or icons alone.

8. **Empty state required.** Every table with dynamic data must handle the empty state using `EmptyEntity`.

9. **Mobile: card layout or horizontal scroll.** At screens <768px, either convert the table to stacked cards or wrap in `overflow-x-auto`.

10. **No decorative animations.** Table rows must not fade/slide in. Cards may have a single `hover:bg-muted/40 transition-colors` effect. No spring, no stagger, no glow.

11. **Respect `prefers-reduced-motion`.** All transitions must be wrapped or safe under `prefers-reduced-motion: reduce`.

---

## 6. Quick Reference — Common Patterns

### Dashboard Metric Card (Minimalist)
```tsx
<div className="bg-card border border-border rounded-[var(--radius)] p-4 space-y-1">
    <span className="text-xs text-muted-foreground">{label}</span>
    <span className="text-2xl font-mono font-semibold tabular-nums text-foreground">{value}</span>
    {delta && (
        <span className={`text-xs font-mono tabular-nums ${delta > 0 ? 'text-accent' : 'text-destructive'}`}>
            {delta > 0 ? '+' : ''}{delta}%
        </span>
    )}
</div>
```

### Clickable Card Navigation
```tsx
<div
    className="bg-card border border-border rounded-[var(--radius)] p-4 hover:bg-muted/40 transition-colors cursor-pointer"
    onClick={onClick}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
>
    {children}
</div>
```

### Table with Sorting Indicator
```tsx
<th className="h-9 px-3 text-left text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors cursor-pointer">
    <div className="flex items-center gap-1">
        {label}
        {sortActive ? (
            <ArrowUpIcon className="h-3 w-3 text-secondary" />
        ) : (
            <ArrowUpDownIcon className="h-3 w-3 opacity-0 group-hover:opacity-100" />
        )}
    </div>
</th>
```

### Inline Status Cell
```tsx
<td className="px-3 text-center">
    <Badge variant={status === 'active' ? 'success' : status === 'pending' ? 'warning' : 'error'}>
        {status}
    </Badge>
</td>
```

---

> **References:** `theme-guide.md` (design philosophy, tokens, layout), `color-guide.md` (color tokens, status colors, accessibility), `@/components/ui/` (existing primitives).
