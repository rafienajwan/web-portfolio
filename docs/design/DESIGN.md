# Web Portfolio: Dual Theme, 3D Live-Coding Laptop and Project Stickers

The portfolio of Rafie Najwan Anjasmara (Anjas): **Light Mode default + Dark Mode toggle**, a **CSS 3D Luxury Laptop** with a **live coding animation** that closes its lid as you scroll down, a photo with a **light that circles its frame**, a **deck of project cards that moves by itself**, and **project characters as small vinyl toys and hand-drawn pen marks** standing on each section's edge.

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

## 2. Hero Centerpiece: 3D Luxury Laptop (Live Coding, Shuts as You Pass)

- **CSS 3D from flat layers:** base, keyboard deck, the two sides of the lid, and a shade over the screen share one `perspective: 1350px`. Nothing is nested in 3D, so a phone has little to work out.
- **Midnight Obsidian aluminum** in both themes.
- **One scene per project, looped:** Medini CRM, Kamar Pelajar (eventz), BiteWise, Medic E-Commerce, Floou API, Mini Orchestrator and MIRAGE. A scene shows the project's name, a file name, up to seven lines of code in the language that project uses, and one plain line with the result. The code is written for the site and shows only what Anjas built. There are no counts or claims on the screen.
- **How a scene runs:** the lines are typed one after the other, then the result appears, and after 7.8 seconds the next project follows. The end of a scene's own animation starts the next one, so a closed lid or a laptop out of sight simply stops the loop.
- **Nothing jumps:** all scenes lie in the same place, and text sizes follow the width of the screen. 41 characters and 7 lines fit from a 360px phone up.
- **Typing never repaints:** each line lies under a cover in the screen's own colour that slides away. While the laptop moves or is shut, the scene stands still and is painted into the lid. It goes on from the same place.
- **It really shuts.** The laptop swings round while its lid folds down, and the view rises from just below the screen to above the lid. At the end the visitor looks down on a shut laptop: the cover on top, the edge of the base in front, no screen in sight. Every plate shows the side the eye really sees, so base, keyboard and lid stay together at any moment of the turn.
- **Calm, and in view:**
  - The scroll only says when to turn. The turn plays by itself on every device, from a soft start to a soft landing, and never waits for the page or holds it.
  - Shutting takes 1.8 seconds, or 1.2 for a visitor who scrolls past. Opening takes 1.2, or 0.8.
  - It starts to shut 360px of scroll before the shut laptop would reach the header, and not before the page has moved 120px. The visitor has had the open screen in view by then.
  - While it shuts, it sinks to the end of its section. That keeps it in view longer.
  - It opens again once all of it would be below the header. Closing and opening have separate points, and a trembling finger changes nothing. A change of mind halfway goes on from where the lid is.
  - At the top of the page it always stands open. After a fast flick past it, it is shut when the visitor comes back.
  - **To adjust it:** the times and the starting points are in `LAPTOP_TURN` in `src/lib/laptopTurn.ts`.
- **`prefers-reduced-motion: reduce`:** Static open laptop with one complete scene. Screen readers skip the screen.

---

## 3. Project Stickers & Pen Marks

One small family of die-cut laptop stickers and a handful of hand-drawn pen marks.

- **Same hand throughout:** 3px ink outline (`#1C2032`), white die-cut edge, flat palette colour printed slightly off the line, the same two-dot face and the same two feet. No gradients, gloss or glow. One drawing serves both themes.
- **Every sticker is an object from real work**, standing on an edge of what it belongs to and never over text. Project stickers stand on the floor of their gallery card, and on top of their picture on the projects page. The others stand on top of their section card:
  1. **Medic E-Commerce:** a parcel with a medical plus.
  2. **Mini Orchestrator:** a shipping container with a heartbeat.
  3. **BiteWise:** a food bowl.
  4. **Floou API:** a potted plant.
  5. **Work experience:** a calendar chat bubble with ticks, for the WhatsApp booking flow.
  6. **Core focus:** a small laptop, a relative of the hero laptop.
  7. **Contact:** a letter in its envelope.
  8. **Badges and certifications:** a medal on its ribbon. This one stands on the line above the entries.
  9. **MIRAGE:** a decoy duck, for the decoy that suspicious requests are sent to.
- **Pen marks** (leaf, plus, pulse, tick, cursor, star) sit beside the Projects heading, around the portrait and between the names in the tool row.
- **The toys walk to and fro:** on the edge or floor they stand on, at a calm 26px a second, with stepping feet and a slight sway. `SectionMascot.tsx` measures the free way when the page changes size, so a toy turns back before any text, picture, button or desk object. Where there is hardly any room it steps on the spot. At each end they turn around like a figure on a stand, and they look and lean where they go. They stand still for a trick, and rest out of sight and while the cards move. Every moving piece is a layer of its own, so walking paints nothing.
- **The rest answers the visitor, then settles:** stickers climb up when scrolled into view, watch the pointer, and do one short trick on hover, tap or focus. A trick waits until the page and the cards stand still. Pen marks beside the heading and the portrait sway with the scroll and step away from the pointer. None of these marks loop.
- **`prefers-reduced-motion: reduce`:** every sticker stands still in its finished pose.

---

## 4. Photo Frame

A thin ring of light in the site's indigo, pink and teal turns slowly around the photo, one round in 9 seconds. It is one painted disc behind the photo that rotates as a whole; the photo itself stays still. It stops when the photo is out of sight, and it stands still for visitors who prefer reduced motion.

---

## 5. Project Gallery

The five projects lie in a deck in the middle of the page: one card in front, its two neighbours tucked close behind it.

- **Inside the column of the header.** Front card and neighbours together are exactly as wide as the header's content, 1180px at most. Nothing reaches the edges of the window.
- **It never holds the page.** The gallery is as tall as its cards and scrolls by like any other part. It neither follows the page scroll nor moves it, and it takes neither the wheel nor the focus.
- **It moves on by itself** after 5 seconds. The bar in the active dot fills up meanwhile. The bar is the timer, so it stands still whenever the timer does: while the visitor points at a card, touches it, has the keyboard focus in it, has stopped it with the pause button, or has another tab open. Then it goes on from the same place. After a move by hand and when the gallery comes back into view it starts from empty.
- **The visitor can move it** with a sideways swipe, the arrows, the dots, the left and right keys, or a click on a neighbour. Up-and-down scrolling stays with the browser.
- **Changing cards:** the next card comes forward while the front card fades out and slips behind the others. After the last card comes the first, in the same direction, so nothing rewinds.
- **One centre line.** This is the only section with a centred heading: heading, front card and dots share the middle. The pause button and the counter hang beside the arrows so they cannot push the dots off centre.
- **Pictures are large.** Several captures share one screen and switch with the thumbnails below it. Terminal captures are never shown narrower than 516px on desktop or 336px on a 390px phone.
- **`prefers-reduced-motion: reduce` or no JavaScript:** a plain list of all five projects, in order, without a timer or a countdown.
- **The way to all projects:** a filled button on the centre line below the controls.

---

## 6. Projects Page

`/projects` shows every project at once, so a visitor can compare them without waiting or clicking. It shares the header, footer, background and both switches with the home page.

- **Pictures carry it, in three sizes.** The first and strongest project leads, with a large picture beside its text. The others stand in pairs of a larger and a smaller picture, and the larger one changes sides from pair to pair. Pictures wear the same dark metal frame as in the gallery. There are no cards and no panels around them. A line under the picture says who made what it shows, or that its traffic is test traffic.
- **Easy to compare.** Name, type, period, two sentences, technologies and the link come in the same order everywhere. In a pair the pictures end and the names begin on one line. On phones the projects follow each other in one column.
- **Team work is said in the type line,** beside what kind of project it is.
- **One list feeds it.** A new project is one more entry in `src/data/projects.ts`. The sizes follow from its place in the list, and a last one without a partner leads a row of its own. The home gallery picks its cards from the same list.
- **Quiet.** Nothing on this page moves by itself.
- **The way back** stands above the heading. The menu leads to the sections of the home page, and Contact to the card at the end of this page.

---

## 7. Tool Row

Under the four stack lists every tool glides by in one row, with a pen mark between the names.

- **On its own, in one direction,** at a calm 36px or so a second, the same on every screen and in both languages. The page scroll does not move it.
- **No seam.** Two equal lists move by the width of one, so the end looks exactly like the start. The row waits for the fonts before it sets off, so names never change width on the way.
- **The visitor can stop it.** It rests while pointed at or held. A tap on the row stops and starts it. There is no pause mark: the button for it only comes into sight with the keyboard.
- **It rests out of sight,** and both ends fade out.
- **`prefers-reduced-motion: reduce` or no JavaScript:** all names stand still, wrapped over a few lines, without copies.

---

## 8. Badges and Certifications

A section of its own between Work experience and Core focus.

- **An open strip, not a third panel.** The heading and the entries stand on the page background between two thin lines. It gives the eye a rest between the two white panels.
- **Three columns of their own width** from 1024px: the Google Cloud badges with four names from the public profile, Bangkit Academy, and the two IDCamp classes one above the other. Two columns from 640px, one below that. There are no icons and no copies of anyone's badge pictures.
- **Said as it is:** the IDCamp entries are scholarship classes and are not called certifications. Bangkit also stays in Work experience, because it was a role in a team.
- **Not in the menu.** The section follows Work experience directly, and a fifth entry would crowd the header at 768px.

---

## 9. Contact Card

- **Ways to reach Anjas stand together:** the email address with its copy button, then Instagram. On a phone Instagram has its own line under the email. LinkedIn, GitHub and the CV stay in the bottom line.
- **The Instagram icon** is a small inline drawing in the text colour, because the icon set has no brand marks.

---

## 10. Keeping Motion Smooth on Phones

- **Only `transform` and `opacity` move.** Anything that loops or glides is handed to the browser whole, so it keeps running while the page is busy. This also holds for browsers without scroll-driven animations, such as Safari 18.
- **One frame loop for the whole page** (`src/lib/frames.ts`). It reads the scroll position once per frame for every part. Sizes and places are measured when the page changes size, never while it scrolls.
- **Out of sight means stopped.** Parts off screen are skipped and their loops are paused.
- **One thing at a time.** While the laptop turns on a phone, pen marks and the arrow back to the top rest and then catch up. Project pictures are decoded only while the page stands still.
- **No layer wider than about 1000px.** Safari cuts wider ones into tiles that the page has to supply on the way. The tool row therefore moves as four groups per round.
- **No layer without need.** Sections and headings give theirs back once they have arrived, and the background keeps its size when Safari's toolbar slides away.
- **Phones get lighter surfaces:** a nearly solid bar instead of blurred glass, and a still background on one layer.

---

## 11. Going Live

`vercel.json` lets `main` go live only when its newest commit is a merged pull request: `Merge pull request #N ...`, or a squash title that ends in `(#N)`. Any other commit on `main` is skipped. Every other branch gets a preview.

---

## 12. The Opening and the Objects

The home page opens with the things on a developer's desk, floating in front of it: laptop, backpack, headphones, keyboard, mouse, hub, drive and cable. Scrolling or "Enter the site" leads in. `src/components/Opening.tsx` runs it, `src/lib/openingScene.ts` moves it.

- **There at once.** The opening first shows pictures of the objects, loaded with the page. The 3D scene fades in over them, in the same place, when it is ready. Places and angles of both are in `src/data/desk.ts`.
- **Real 3D, built in code.** The shapes are in `src/lib/shapes.ts`, their surfaces and the studio light in `src/lib/materials.ts`. No model files. The shade in the creases is baked into `public/assets/models/shade.bin`: run `npm run bake` after every change to a shape, then `npm run render` for new pictures. A test fails when the first was forgotten.
- **Untidy, but in balance.** Every object has its own angle and size, but the left and the right half of the window weigh the same: backpack and laptop, the two heavy ones, stand on either side, and the small ones make up the difference. Weight is the area an object covers. Nothing is cut off.
- **The laptop stays.** It flies into the hero and is the hero's laptop from then on. It looks almost straight at the visitor, so the code on its screen can be read. That code is a part of the page, laid exactly on the 3D screen. The lid shuts calmly as the visitor scrolls on. `LuxuryLaptop3D.tsx` (section 2) stands in for it when there is no opening.
- **The rest is thrown out** to the left and the right on the way in, so that only the laptop stays in sight. On the page the objects are simply there, right and left in turn. They lie behind the content and in its free places, in the margins on wide windows and in the gaps between sections on narrow ones, so they cover nothing and nothing hides them.
- **Nothing trembles.** What belongs to the page is scrolled by the browser, never by script: the objects are pictures in their sections (`DeskObject.tsx`), and once the laptop has landed its canvas lies on the page around it. They drift gently in place and do not turn with the scroll.
- **They belong to the page.** They throw soft shadows on it, and their light has its colours: teal from the left, violet and pink from the right. On the dark theme dark things are made of a lighter cloth and rubber and get brighter edges, so they never sink into it.
- **The photo waits** until the visitor is on the page. Then it pops out together with its frame and pen marks.
- **Smooth before sharp.** A device that cannot keep up gets fewer pixels. After the landing nothing is drawn but the lid.
- **No opening** with `prefers-reduced-motion: reduce`, without JavaScript, or without WebGL: the page starts with the hero.

- **The characters are vinyl toys** in the same light, on the edges where the drawn stickers stood. `scripts/figures.mjs` models them and `npm run render` takes their pictures, layer by layer, so eyes, leaves, flaps and pens still move on their own (`SectionMascot.tsx`).

---

## 13. Navigation

A floating bar of liquid glass, 880px wide at most, that is there from the first moment. It never changes its looks while the page scrolls, so nothing about it has to appear. In Chromium its rim bends what passes behind it. A drop of the same glass marks the current section. On phones the bar is nearly solid and has no blur.

---

## 14. Glass

Frosted panels in front, clear glass behind, from the same family as the navigation bar.

- **The motif:** four tilted sheets and two discs of clear glass overlap at the edges of the window (`PetalArcBackdrop.tsx`), with a sheen from the top left and a fine bright rim. They lie on the layers of the washes and move with them. No rays, no flowers, no rows of tiles.
- **The panels:** Work experience, Core focus and Contact are about two thirds opaque with a 22px blur. The motif and the desk objects glow through, never sharp enough to disturb the text.
- **Where it stops:** the gallery cards stay solid, because their neighbours lie right behind them.
- **Phones** get smaller shapes that stand still, and denser panels without blur. The shapes are plain gradients everywhere, so they cost no blur.
