# Web Portfolio: Dual Theme, 3D Live-Coding Laptop and Project Stickers

The portfolio of Rafie Najwan Anjasmara (Anjas): **Light Mode default + Dark Mode toggle**, a **CSS 3D Luxury Laptop** with a **live coding animation** that closes its lid as you scroll down, a photo with a **light that circles its frame**, a **ring of projects that turns by itself**, and **hand-drawn project stickers and pen marks** standing on each section's edge.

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
| `--bg-canvas` | `#0E0F2D` | Deep cosmic indigo-navy full-bleed environment |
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
- **Typing never repaints:** each line lies under a cover in the screen's own colour that slides away. The cover, the dimming of the screen and the turn are transforms and opacity on their own layers. Typing rests while the lid moves and stops when the laptop is out of sight.
- **Live Coding Screen Animation:** Displays a real-time typing code editor (NestJS/Go/TypeScript snippets with syntax highlighting, blinking cursor, and live `"✓ 10,000+ tests passed"` terminal bar).
- **Scroll-Linked Lid Closing:**
  - `0% scroll`: Lid open at `108°`, screen glowing & typing code live.
  - `0% -> 100% scroll`: Hinge smoothly rotates shut (`rotateX`) per scroll pixel; screen dims cleanly onto the keyboard deck.
  - `100% scroll`: Sleek closed luxury laptop monolith with Blurple rim sheen.
  - `prefers-reduced-motion: reduce`: Static open laptop with completed code snippet.

---

## 3. Project Stickers & Pen Marks

One small family of die-cut laptop stickers and a handful of hand-drawn pen marks.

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
- **Motion answers the visitor, then settles:** stickers climb up when scrolled into view, watch the pointer, and do one short trick on hover, tap or focus. A trick waits until the page and the cards stand still. Pen marks sway with the scroll and step away from the pointer. Nothing here loops.
- **`prefers-reduced-motion: reduce`:** every sticker stands still in its finished pose.

---

## 4. Photo Frame

A thin ring of light in the site's indigo, pink and teal turns slowly around the photo, one round in 9 seconds. It is one painted disc behind the photo that rotates as a whole; the photo itself stays still. It stops when the photo is out of sight, and it stands still for visitors who prefer reduced motion.

---

## 5. Project Gallery

The four projects stand on one 3D ring: one card in front, a neighbour tilted and peeking in on each side.

- **It turns by itself.** After 5 seconds without the visitor doing anything here, the next card glides in. After the last comes the first, in the same direction, so nothing rewinds.
- **The visitor comes first.** It waits while a finger, a moving pointer or keyboard focus is on it, and for 5 quiet seconds after any scroll, swipe or click. It only runs while at least half of it is on screen and the tab is open. A pause button beside the arrows stops it for good.
- **The page never scrolls by itself.** The ring's position is the sum of two things: whole cards from the timer, arrows, dots, keys and swipes, and what the page scroll adds. They only add up, so both work at the same time without a jump.
- **On larger screens the page scroll turns the ring too.** From 1024px wide and 620px tall the section is held below the header for about two screens. Smaller windows are not held; there the ring turns with a sideways swipe, and the browser keeps up-and-down scrolling.
- **Each project rests in the exact middle,** with the same sliver of a neighbour on each side. When the page scroll stops between two cards, the nearest one settles.
- **One centre line.** This is the only section with a centred heading: heading, front card and dots share the middle. The pause button and the counter hang beside the arrows so they cannot push the dots off centre. On larger screens the card and its controls are centred together below the header.
- **Air around the card.** About two thirds of the window on larger screens: 960px at 1440. On a 390x844 phone the card and its controls fit on one screen.
- **Pictures are large.** Several captures share one screen and switch with the thumbnails below it. Terminal captures are never shown narrower than 516px on desktop or 336px on a 390px phone.
- **`prefers-reduced-motion: reduce` or no JavaScript:** a plain list of all four projects, in order, without a timer.

---

## 6. Keeping Motion Smooth on Phones

- **Only `transform` and `opacity` move.** Anything that loops or glides is handed to the browser whole, so it keeps running while the page is busy. This also holds for browsers without scroll-driven animations, such as Safari 18.
- **One frame loop for the whole page** (`src/lib/frames.ts`). It reads the scroll position once per frame for every part. Sizes and places are measured when the page changes size, never while it scrolls.
- **Out of sight means stopped.** Parts off screen are skipped and their loops are paused.
- **Phones get lighter surfaces:** a solid header instead of blurred glass, and a still background on one layer.

---

## 7. Going Live

`vercel.json` lets `main` go live only when its newest commit is a merged pull request: `Merge pull request #N ...`, or a squash title that ends in `(#N)`. Any other commit on `main` is skipped. Every other branch gets a preview.
