/** What a moving part may know about the page. Read once for all parts, never from inside a part. */
export interface View {
  now: number;
  /** Milliseconds since the previous frame. */
  elapsed: number;
  scroll: number;
  /** When the page last scrolled, on the same clock as `now`. */
  scrolledAt: number;
  height: number;
  /** Where the page itself begins: at the hero, below the opening. */
  start: number;
  /** The furthest the page can scroll. */
  end: number;
  /** Something large is moving. Decoration that follows the scroll rests until it is done. */
  quiet: boolean;
}

interface Part {
  /** Layout reads go here. Runs at the start and when the page changes size, never because of a scroll. */
  measure?: (view: View) => void;
  /** Runs before the first draw each time the part comes on screen. */
  arrive?: (view: View) => void;
  /** Writes only. Return true to get another frame, anything else to sleep until the next scroll or wake(). */
  draw: (view: View) => boolean | void;
}

const view: View = { now: 0, elapsed: 0, scroll: 0, scrolledAt: 0, height: 1, start: 0, end: 1, quiet: false };
const parts = new Set<{ part: Part; seen: boolean; arriving: boolean; awake: boolean }>();
let width = 0;
let frame = 0;
let previous = 0;
let stale = false;
let resized: ResizeObserver | null = null;

function run(now: number) {
  frame = 0;
  view.now = now;
  view.elapsed = previous ? Math.min(50, now - previous) : 1000 / 60;
  previous = now;

  if (stale) {
    stale = false;
    view.start = document.getElementById("hero")?.offsetTop ?? 0;
    view.end = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    parts.forEach(({ part }) => part.measure?.(view));
  }
  let busy = false;
  parts.forEach((entry) => {
    if (!entry.seen || !entry.awake) return;
    if (entry.arriving) entry.part.arrive?.(view);
    entry.arriving = false;
    entry.awake = entry.part.draw(view) === true;
    busy ||= entry.awake;
  });
  if (busy) request();
  else previous = 0;
}

function request() {
  if (!frame) frame = window.requestAnimationFrame(run);
}

function wakeAll() {
  parts.forEach((entry) => (entry.awake = true));
  request();
}

/** Safari bounces past the top of the page and then reports less than 0, which no part has to expect. */
const scrolled = () => Math.max(0, window.scrollY);

// Read in the event, before any part has written a style for this frame, so it never forces a layout.
function onScroll() {
  view.scroll = scrolled();
  view.scrolledAt = performance.now();
  wakeAll();
}

function onResize() {
  // Safari's toolbar slides away while the page scrolls and changes only the height. Following it
  // would shift every scroll-linked movement halfway through, so a phone counts only a new width.
  const toolbarOnly = window.innerWidth === width && window.matchMedia("(pointer: coarse)").matches;
  if (toolbarOnly) return;
  width = window.innerWidth;
  view.height = window.innerHeight;
  remeasure();
}

function remeasure() {
  stale = true;
  wakeAll();
}

/**
 * Adds one moving part to the page's single frame loop. The part runs only while `node` is on screen;
 * off screen it is skipped and `node` carries data-off-screen, which pauses the CSS loops inside it.
 */
export function addPart(node: Element, part: Part, near = "0px") {
  const entry = { part, seen: false, arriving: false, awake: true };
  if (!parts.size) {
    view.scroll = scrolled();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    resized = new ResizeObserver(remeasure);
    resized.observe(document.body);
    width = window.innerWidth;
    view.height = window.innerHeight;
  }
  parts.add(entry);
  stale = true;

  const watcher = new IntersectionObserver(
    ([{ isIntersecting }]) => {
      entry.arriving ||= isIntersecting && !entry.seen;
      entry.seen = isIntersecting;
      node.toggleAttribute("data-off-screen", !isIntersecting);
      if (isIntersecting) wake();
    },
    { rootMargin: near },
  );
  watcher.observe(node);

  const wake = () => {
    entry.awake = true;
    if (entry.seen) request();
  };
  const remove = () => {
    watcher.disconnect();
    parts.delete(entry);
    if (parts.size) return;
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    resized?.disconnect();
    window.cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
  };
  return { wake, remove };
}

/** Asks the decoration to rest, and wakes it again to catch up. */
export function hush(on: boolean) {
  if (view.quiet === on) return;
  view.quiet = on;
  if (!on) wakeAll();
}

/** True once the page has not scrolled for a moment. */
export const pageIsStill = () => performance.now() - view.scrolledAt > 250;

/** Moves `from` towards `to` as a soft follow that feels the same at any frame rate. */
export function follow(from: number, to: number, elapsed: number, lagMs: number) {
  return to + (from - to) * Math.exp(-elapsed / lagMs);
}
