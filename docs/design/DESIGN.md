# Web Portfolio — Discord-Inspired Dual-Theme, 3D Live-Coding Laptop & Project Stickers

Adapted from the Discord Style Reference (`https://styles.refero.design/style/faec4b0c-cf93-4150-97de-0a8e7eed1840`), tailored for Rafie Najwan Anjasmara (Anjas) with **Light Mode default + Dark Mode toggle**, a **CSS 3D Luxury Laptop** displaying a **live coding animation** that closes its lid as you scroll down, and **hand-drawn project stickers and pen marks** standing on each section's edge.

**Default Theme:** Light (`#F5F6FC` bright airy canvas) + Full Cosmic Dark Mode (`#0E0F2D`)  
**Liveliness Dial:** `ENERGY 3 / RHYTHM 3 / MOTION 3`

---

## 1. Dual-Theme Palette Tokens

### Light Mode (Default)
| Token | Hex | Role |
|---|---|---|
| `--bg-canvas` | `#F5F6FC` | Bright, airy primary canvas with subtle indigo/teal ambient wash |
| `--surface-card` | `#FFFFFF` | Crisp elevated section cards (`24px` radius) |
| `--surface-chrome` | `#1E2130` | Embedded dark code/product preview frames inside cards |
| `--fg-primary` | `#0E1018` | Bold 800-weight display headlines & primary copy |
| `--fg-muted` | `#4A5164` | Secondary body prose (WCAG AA >= 7.2:1) |
| `--color-blurple` | `#5865F2` | Primary CTA buttons, active focus states, scroll progress rail |
| `--color-dark-blurple` | `#3442D9` | Primary CTA hover / active state |

### Dark Mode (Cosmic Toggle)
| Token | Hex | Role |
|---|---|---|
| `--bg-canvas` | `#0E0F2D` | Deep Discord cosmic indigo-navy full-bleed environment |
| `--surface-card` | `#171A3C` | Cosmic section cards (`24px` radius) |
| `--surface-chrome` | `#23272A` | Embedded dark UI chrome & app surfaces (`#2C2F33` inner) |
| `--fg-primary` | `#FFFFFF` | Snow white display headlines |
| `--fg-muted` | `#BABCD9` | Fog lavender-neutral body copy (WCAG AA >= 8.5:1) |
| `--color-blurple` | `#5865F2` | Primary CTA buttons & active states |

### Vibrant Stage Accents (Both Modes)
- **Core Focus Stage:** Indigo-Blurple surface tint (`#EEF0FF` light / `#1C205C -> #3E2B85` dark)
- **Selected Projects Stage:** Signature Purple-to-Fuchsia vibrant showcase frame (`#6E2B9E -> #C8378E`)
- **Contextual Highlights:** Spring Green `#57F287` (active role), Vivid Cerulean `#00B0F4` (cloud/infra), Ember Orange `#FDA220` (achievements)

---

## 2. Hero Centerpiece: 3D Luxury Laptop (Live Coding + Scroll-to-Close)

- **Built with pure hardware-accelerated CSS 3D** (`perspective: 1400px`, `transform-style: preserve-3d`, zero Three.js bundle bloat).
- **Theme-matched chassis:** Space Silver anodized aluminum in Light Mode; Midnight Obsidian aluminum in Dark Mode.
- **Live Coding Screen Animation:** Displays a real-time typing code editor (NestJS/Go/TypeScript snippets with syntax highlighting, blinking cursor, and live `"✓ 10,000+ tests passed"` terminal bar).
- **Scroll-Linked Lid Closing:**
  - `0% scroll`: Lid open at `108°`, screen glowing & typing code live.
  - `0% -> 100% scroll`: Hinge smoothly rotates shut (`rotateX`) per scroll pixel; screen dims cleanly onto the keyboard deck.
  - `100% scroll`: Sleek closed luxury laptop monolith with Blurple rim sheen.
  - `prefers-reduced-motion: reduce`: Static open laptop with completed code snippet.

---

## 3. Project Stickers & Pen Marks

One small family of die-cut laptop stickers replaces the earlier 3D-shaded mascots, and hand-drawn pen marks replace the glitter stars.

- **Same hand throughout:** 3px ink outline (`#1C2032`), white die-cut edge, flat palette colour printed slightly off the line, the same two-dot face and the same two feet. No gradients, gloss or glow. One drawing serves both themes.
- **Every sticker is an object from real work**, standing on an edge of what it belongs to and never over text. Project stickers stand on the floor of their gallery card, the others on top of their section card:
  1. **Medic E-Commerce:** a parcel with a medical plus.
  2. **Mini Orchestrator:** a shipping container with a heartbeat.
  3. **BiteWise:** a food bowl.
  4. **Floou API:** a potted plant.
  5. **Work experience:** a calendar chat bubble with ticks, for the WhatsApp booking flow.
  6. **Core focus:** a small laptop, a relative of the hero laptop.
  7. **Contact:** a letter in its envelope.
- **Pen marks** (leaf, plus, pulse, tick, cursor, star) sit beside the Projects heading, around the portrait and between the items of the tool ribbon.
- **Motion answers the visitor, then settles:** stickers climb up when scrolled into view, watch the pointer, and do one short trick on hover, tap or focus. Pen marks sway with the scroll and step away from the pointer. Nothing here loops; the hero laptop's screen is the only loop on the page.
- **`prefers-reduced-motion: reduce`:** every sticker stands still in its finished pose.

---

## 4. Project Gallery

The four projects share one horizontal 3D gallery: one card in front, the next one tilted and peeking in from the side.

- **The visitor moves it, never a timer.** From 1024px wide and 620px tall the section is held below the header, and the page scroll glides the cards for about two screens. Scrolling back reverses it. Smaller windows get a native swipe row with snapping. Arrows, dots, the left and right keys and keyboard focus go to the same positions.
- **Each project rests in the exact middle.** The path eases between rests, and a card follows the scroll slightly even while it rests, so the page never feels stuck. When the scrolling stops, the nearest card settles in the middle. On phones every card snaps to the middle, the first and last too, with the same sliver of a neighbour on each side.
- **One centre line.** This is the only section with a centred heading: heading, front card and dots share the middle. The counter hangs beside the arrows so it cannot push the dots off centre. On larger screens the card and its controls are centred together below the header.
- **Air around the card.** About two thirds of the window on larger screens: 960px at 1440. On a 390x844 phone the card and its controls fit on one screen.
- **Pictures are large.** Several captures share one screen and switch with the thumbnails below it. Terminal captures are never shown narrower than 516px on desktop or 336px on a 390px phone.
- **Smoothness:** only `transform` and `opacity` move. The cards follow the page scroll like a damped spring, so mouse-wheel notches become one glide; on phones the browser moves them exactly with the finger. Nothing re-renders per frame, and nothing runs while the visitor is still.
- **`prefers-reduced-motion: reduce` or no JavaScript:** a plain list of all four projects, in order.
