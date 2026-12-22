# Trinetra Academy — Design System (`DESIGN.md`)

Unified design specification for the Trinetra Academy online exam portal (combining `unslop`, `impeccable`, and `ui-ux-pro-max` standards).

## 1. Color Tokens (Light & Dark Mode)

All dashboard and portal surfaces use semantic CSS custom properties (`--cap-*`) defined in `frontend/src/index.css`. Avoid hardcoded `#2D493B` / `#F3EADB` legacy colors in web UI (reserved only for printable A4 PDF templates).

| Token | Light Mode (`.dash-bg`) | Dark Mode (`.dash-bg.dark`) | Role |
| --- | --- | --- | --- |
| `--cap-outer` | `#fafafa` | `#0c0c0e` | Outer canvas / frame |
| `--cap-bg` | `#ffffff` | `#151517` | Sidebar & header chrome |
| `--cap-card` | `#ffffff` (frosted `0.76` over photo) | `#151517` | Raised card surface |
| `--cap-subtle` | `#f5f5f5` (frosted `0.72` over photo) | `#202020` | Pills, nested strips, inputs |
| `--cap-border` | `#e5e5e5` | `#26262a` | Quiet hairline borders |
| `--cap-text` | `#020617` / `#171717` | `#ffffff` | Primary headings & body |
| `--cap-text-secondary` | `#0f172a` / `#525252` | `#b3b3b3` | Secondary descriptions |
| `--cap-muted` | `#334155` / `#737373` | `#9e9e9e` | Hints, dates, meta labels |
| `--cap-primary` | `#2563eb` | `#2563eb` | Primary CTA & active selection |
| `--cap-green` | `#00DA92` | `#00DA92` | Positive / live status indicator |
| `--cap-purple` | `#7466F6` | `#7466F6` | Secondary chart / series accent |
| `--cap-red` | `#E10B05` | `#E10B05` | Error / stop / warning state |

## 2. Typography

- **Interface & Gujarati:** `Plus Jakarta Sans`, `Anek Gujarati`, `Hind Vadodara`, sans-serif
- **Weights:** Use `500`–`600` for body/labels, `700`–`800` for headings and key metrics. Avoid `900` in Gujarati scripts to prevent ink-blotting and clipping.
- **Numerals:** Use `font-variant-numeric: tabular-nums` on timers, scores, ranks, and KPI counters.
- **Case:** Prefer sentence case; avoid wide-tracked uppercase labels in Gujarati or English UI.

## 3. Spacing & Layout

- Follow a **4px / 8px** spacing rhythm (`4, 8, 12, 16, 20, 24, 32`).
- Keep consistent padding inside sibling cards and lists.
- Mobile bottom navigation and action buttons respect `env(safe-area-inset-bottom)` and maintain comfortable touch targets (`min-height: 44px` on primary mobile actions).

## 4. Accessibility & Browser Surfaces

- Maintain **≥4.5:1** contrast for body text and **≥3:1** for large text / icons in both Light and Dark modes.
- Keep visible keyboard focus rings via `:focus-visible` (`outline: 2px solid #2563eb; outline-offset: 2px`). Never strip focus outlines without a visible replacement.
- Respect `@media (prefers-reduced-motion: reduce)` across all transitions and animations.
- Theme `::selection`, scrollbars, and `caret-color` from the palette.

## 5. Icons & Media

- Use `lucide-react` vector icons with consistent stroke weight and sizing (`14–18px`).
- Never use lowercase React inline style typos (`bordercolor`, `borderTopcolor`, `badgecolor`, `accentcolor`, `tagcolor`).
- Keep Light Mode Admin Panel frosted cards (`rgba(255, 255, 255, 0.74–0.85)` + `blur(14px)`) over the softly blurred background photo (`blur(2px)`) for both clarity and visual character.
