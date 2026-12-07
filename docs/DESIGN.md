# Healthtake Design System

Transcribed from the Figma board `gyXKfuGjSSB6NOc0uuPKYX` ("Healthake App UI").
Colors below were read out of the board's **node data** (fills), not eyeballed
from screenshots — they are exact.

The customer iOS app implements these as `enum Brand` in
`apps/customer-ios/Sources/CustomerApp/Core/Design/Brand.swift`. Change the
token there, not inline literals.

## Brand palette

| Token | Hex | Role |
|---|---|---|
| `green` | `#3B854F` | Primary action — the board's `Continue` button fill. White 17pt medium text on it = 4.6:1 (passes AA). |
| `greenBright` | `#00BF63` | "Pesan lagi" labels and "Selesai" status text on white. |
| `greenDeep` | `#275F33` | Darkest green: gradient start, emphasis text, press states. |
| `greenTint` | `#E8F3EC` | Tinted surface, avatar backing, selected pills. |
| `rating` | `#FCC74F` | Star rating glyphs only. |
| `orange` | `#FF751F` | Attention dot / cart badge. Used sparingly. |
| `danger` | `#D64545` | Destructive and failed states. |

## Neutrals

| Token | Hex | Role |
|---|---|---|
| `ink` | `#1F2933` | Primary text. |
| `inkMuted` | `#6D6D6D` | Secondary text (the board's `1 menu`, dates). |
| `inkSubtle` | `#9A9A9A` | Tertiary text, disabled icons. |
| `line` | `#E5E5E5` | Hairline borders and dividers. |
| `surface` | `#FFFFFF` | Cards. |
| `canvas` | `#F5F5F5` | Page background. |
| `cream` | `#F6F5F1` | Search fields, category chips, icon buttons. |
| `tabRail` | `#E7E7E7` | Bottom navigation rail fill. |
| `tabActive` | `#848484` | Selected-tab circle. |

## Typography

The board specifies Poppins (headings, buttons) and Inter (card titles, tab
labels). The app uses the system stack with matching weights and sizes rather
than bundling two font families; sizes below are the board's values.

| Style | Board | App token |
|---|---|---|
| Screen title | Poppins Medium 20 | `.brandTitle` |
| Button label | Poppins Medium 18 | `.brandButton` (17) |
| Card title | Inter Bold 12 | `.brandCardTitle` (14, upscaled for legibility) |
| Section header | Inter SemiBold 16 | `.brandHeading` |
| Meta / dates | Poppins Regular 10 | `.brandMeta` (11) |

## Geometry

| Token | Value | Use |
|---|---|---|
| `radiusLarge` | 24 | Bottom sheets, hero surfaces |
| `radiusCard` | 16 | Cards |
| `radiusControl` | 14 | Buttons, inputs |
| `radiusPill` | 100 | Chips |
| `screenPadding` | 20 | Horizontal page inset |

## Contrast rules (measured)

- `#3B854F` carries white text at 4.6:1 — safe for ≥17pt medium. Do **not**
  use it behind small (≤13pt) white text.
- `#1F2933` on white is ≈14:1. `#6D6D6D` on white is 5.0:1 — fine at ≥11pt,
  avoid below 11pt for critical copy.
- `#00BF63` on white is 2.4:1 — only for bold/label-sized text, never body copy.

## Screens designed on the board

Only these customer flows exist in Figma; everything else follows the system
without a comp.

1. **Splash** (`Uber Splash Screen`, 3:95) — full green field, centered logo.
2. **Welcome** (`Welcome Screen`, 3:99) — photo collage, logo tile, white
   bottom sheet, `#3B854F` Continue button with trailing arrow.
3. **Phone entry** (`Enter Phone Number`, 3:110) — country selector, phone
   field, green pill CTA.
4. **Orders** (`Main Home Screen`, 183:2486 — mislabeled; it is the order
   history) — bold "Orders" title, order cards with 88×72 thumbnail, date,
   "Selesai" green status, dashed dividers, "Pesan lagi" pill, 4.9 star badge.
5. **Browse** (`Browse Screen`, 183:3036 / 197:4465) — map top, floating search
   circle, white sheet with "Restaurants" heading and restaurant rows.
6. **Account** (`Account Screen`, 195:3852) — grey canvas, profile card,
   `Preferensi` list with green `Baru` pills, tab bar.
7. **Tab bar** (`Tab Bar`, 3:707) — 5 items: Home, Browse, Carts, Orders,
   Accounts; selected item sits in a `#848484` circle with a white glyph.

Restaurant, cart, checkout, tracking, and driver screens have no comp — they
inherit this system.
