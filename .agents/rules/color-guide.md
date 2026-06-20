---
trigger: manual
---

# Color Guide — Modern FinTech & AI Analytics

This color guide defines the official palette for the **IPO Agent** platform — a modern FinTech & AI Analytics dashboard. All UI components must reference these tokens; avoid hardcoded hex values.

## Principles
- Prefer semantic tokens over hardcoded hex values in components.
- Centralize color definitions in one place (CSS variables, design-tokens JSON, or `tailwind.config.js`).
- Provide accessible variants for UI states (hover, active, focus) and status colors.

## Brand Palette (semantic tokens)
- `--color-primary`: main brand color — dark authoritative tone for FinTech trust (CTAs, headers, interactive states)
- `--color-secondary`: vibrant sky-blue accents for data highlights, links, and secondary CTAs
- `--color-accent`: emerald green for positive indicators, growth metrics, and success states
- Provide lighter/darker variants for hover/active states (e.g., `--color-primary-700` / `--color-primary-900`).

### Project Palette
| Role | Token | Hex | Tailwind Alias |
|------|-------|-----|----------------|
| Primary | `--color-primary` | `#0F172A` | `slate-900` |
| Secondary | `--color-secondary` | `#0EA5E9` | `sky-500` |
| Accent | `--color-accent` | `#10B981` | `emerald-500` |

### Derived Variants (recommended)
| Variant | Hex | Usage |
|---------|-----|-------|
| Primary Light | `#1E293B` | Cards, surfaces on dark bg |
| Primary Muted | `#334155` | Borders, dividers |
| Secondary Light | `#38BDF8` | Hover state |
| Secondary Muted | `#E0F2FE` | Badge backgrounds, subtle highlights |
| Accent Light | `#34D399` | Hover state |
| Accent Muted | `#D1FAE5` | Success badges, positive trends |

## Status Colors
- `--color-success`, `--color-warning`, `--color-error`, `--color-info`
- Provide a text/dark variant and a light background variant for badges and alerts (e.g., `--color-success-bg`).

## Neutrals & Text
- Define neutrals for backgrounds, surfaces, borders, and typography:
	- `--bg-default`: `#FFFFFF` (light) / `#0F172A` (dark)
	- `--bg-muted`: `#F8FAFC` (light) / `#1E293B` (dark)
	- `--text-default`: `#0F172A` (light) / `#F1F5F9` (dark)
	- `--text-muted`: `#64748B` (light) / `#94A3B8` (dark)
	- `--border-default`: `#E2E8F0` (light) / `#334155` (dark)

## Gradients
- Store gradients as tokens (e.g., `--gradient-primary`) or Tailwind utilities so they can be reused consistently.

## Accessibility
- Aim for WCAG AA contrast for normal text (≥ 4.5:1) and at least 3:1 for large text.
- Test color combinations for common types of color blindness and ensure information is not conveyed by color alone.

## Implementation Notes
- Configure tokens in the project's canonical theme location (CSS variables, `design-tokens.json`, or `tailwind.config.js`).
- Avoid introducing new ad-hoc shades in components — add them to the token set instead.

This guide should be adapted to match the project's visual identity and brand guidelines.