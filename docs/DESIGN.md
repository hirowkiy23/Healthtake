# Healthtake Design System

Extracted from the Figma board `gyXKfuGjSSB6NOc0uuPKYX` ("Healthake-App-UI") on
2026-12-04. This is the single source of truth for brand across all surfaces
(customer iOS, driver iOS, restaurant dashboard, admin dashboard).

## Brand palette (from Figma renders)

| Token | Hex | Role |
|---|---|---|
| `brand` | `#49a15f` | Primary green — active tabs, highlights, large fills, icons |
| `brand-solid` | `#2d6f3b` | Solid button fill (white text = 6.09:1, passes AA) |
| `brand-strong` | `#275f33` | Hover / darkest text |
| `brand-subtle` | `#e8f3ec` | Tinted surface / selected pill |
| `brand-muted` | `#cfe3d6` | Badge tint |
| `orange` | `#ff751f` | Secondary accent — promos, ratings, attention (sparing) |
| `rating` | `#fcc74f` | Star ratings only |

## Neutrals

| Token | Hex | Role |
|---|---|---|
| `ink` | `#1f2933` | Primary text (charcoal) |
| `ink-muted` | `#6b6b6b` | Secondary text |
| `line` | `#e5e5e5` | Borders / dividers |
| `surface` | `#ffffff` | Cards |
| `canvas` | `#f5f5f5` | Page background |
| `cream` | `#f6f5f1` | Warm surfaces / category pills |

## Typography

| Face | Usage |
|---|---|
| DM Sans | Body / UI text (16px, 500) |
| Poppins | Headings / display |
| IBM Plex Mono | Prices, timestamps, order IDs (12px) |

## Contrast rules (measured, not estimated)

- `#49a15f` must **not** carry white text (3.21:1 — fails AA). Use it for
  surfaces/icons only, or pair with `#275f33` text.
- Solid buttons use `#2d6f3b` (white = 6.09:1).
- Body text uses `#1f2933` on `#ffffff` (≈14:1) — never `#6b6b6b` below 14px
  for critical copy.

## Notes

- The board designs only the **customer iOS** screens (Splash, Welcome, Phone,
  Home, Restaurant) plus a Components library and three tab-bar variants
  (Midnight rail / Candy bento / Editorial strip). Restaurant, admin, and
  driver screens are not in the board — build them from this system.
- Historically the repo carried three different greens (README `#2E7D32`,
  web app `#39925d`, dashboard `#2f8f5b`). `#49a15f` is now canonical; all
  surfaces should converge on it.
