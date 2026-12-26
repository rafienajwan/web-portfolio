import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { addPart, pageIsStill } from "./frames";
import { cardFrame, clamp, glidePath, positionAt, spring, wrap } from "./ring";

/* These match the layouts in globals.css ("Project gallery"). */
const HELD = "(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)";
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** Height of the fixed header: the stage is held right below it. */
const HEADER = 72;

/** The next card glides in after this long without the visitor doing anything here. */
const REST_MS = 5000;
/** How long a glide takes: on its own, and after an arrow, a dot, a key or a swipe. */
const CALM_MS = 1000;
const QUICK_MS = 520;

/** How far, in milliseconds, the cards trail the page scroll. Lower is tighter. */
const TRAIL_MS = 85;
/** Once the page has been still this long, the nearest card settles in the exact middle, a little slower. */
const STILL_MS = 260;
const SETTLE_MS = 150;

/** Sideways travel before a touch counts as a swipe, and the share of a card that turns the ring. */
const SWIPE_PX = 6;
const SWIPE_SHARE = 0.28;

interface GalleryApi {
  turn: (steps: number) => void;
  goTo: (index: number) => void;
  pause: (on: boolean) => void;
}

interface GalleryOptions {
  /** Tall wrapper whose extra height is the held scroll distance. */
  track: RefObject<HTMLElement | null>;
  /** Holds one [data-gallery-item] per card, each with a [data-gallery-card] inside. */
  row: RefObject<HTMLElement | null>;
  /** Called when another card comes to the front, never per frame. */
  onFront: (index: number) => void;
}

/**
 * Turns a ring of project cards. The next card glides in by itself every few seconds, and the visitor can
 * turn the ring at any time: with a swipe, the arrows, the dots, the keys, and on larger screens the page scroll.
 *
 * The ring stands at `turned` (whole cards: timer, arrows, swipes) plus what the page scroll adds. The two only
 * ever add up, so neither can make the cards jump, and nothing here ever scrolls the page.
 * A glide is handed to the browser as one finished animation of transform and opacity. It keeps running
 * smoothly while the page is busy. Only a finger or the page scroll moves the cards frame by frame.
 */
export function useGallery({ track, row, onFront }: GalleryOptions) {
  const api = useRef<GalleryApi | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const trackNode = track.current;
    const rowNode = row.current;
    const stageNode = trackNode?.querySelector<HTMLElement>("[data-gallery-stage]");
    if (!trackNode || !rowNode || !stageNode) return;

    const cards = Array.from(rowNode.querySelectorAll<HTMLElement>("[data-gallery-card]"));
    const count = cards.length;
    const heldQuery = window.matchMedia(HELD);
    const motionQuery = window.matchMedia(MOTION_OK);

    let held = heldQuery.matches;
    let turned = 0;
    let shown = 0;
    let speed = 0;
    let front = 0;
    let scrolled = 0;
    let scrolledAt = 0;
    let start = 0;
    let distance = 1;
    let pitch = 1;
    let flight: { from: number; to: number; parts: Animation[] } | null = null;
    let finger: { x: number; y: number; from: number; moving: boolean; trail: { x: number; at: number }[] } | null = null;

    const fromScroll = () => (held ? positionAt(clamp((scrolled - start) / distance, 0, 1), count) : 0);
    const resting = () => turned + Math.round(fromScroll());

    const report = (position: number) => {
      const nearest = ((Math.round(position) % count) + count) % count;
      if (nearest === front) return;
      front = nearest;
      onFront(nearest);
    };

    /** Writes one position straight to the cards. */
    const place = (position: number) => {
      cards.forEach((card, index) => Object.assign(card.style, cardFrame(wrap(index - position, count), held)));
    };

    // Stickers read this: a card sliding under a still pointer is not a visitor pointing at it.
    const markMoving = (moving: boolean) => void rowNode.toggleAttribute("data-moving", moving);

    /** Stops a glide where it is and keeps about its speed, so whatever comes next takes over without a jump. */
    const land = () => {
      if (!flight) return;
      const { from, to, parts } = flight;
      const { progress, duration } = parts[0].effect!.getComputedTiming();
      const left = Number(duration) - Number(parts[0].currentTime);
      shown = from + (to - from) * (progress ?? 1);
      speed = left > 16 ? (2 * (to - shown)) / left : 0;
      parts.forEach((part) => part.cancel());
      flight = null;
      place(shown);
    };

    const fly = (to: number, duration: number) => {
      land();
      const from = shown;
      const way = to - from;
      if (!way) return markMoving(false);
      // Starts with the speed of the finger that let go and ends in a long soft stop.
      const kick = clamp((speed * duration) / way, 0, 4) * 0.25;
      const easing = `cubic-bezier(0.25, ${kick.toFixed(3)}, 0.3, 1)`;

      place(to);
      const parts = cards.map((card, index) => card.animate(glidePath(index, from, to, count, held), { duration, easing }));
      parts[0].onfinish = () => {
        flight = null;
        shown = to;
        speed = 0;
        markMoving(false);
      };
      flight = { from, to, parts };
      markMoving(true);
      report(to);
    };

    // The timer only runs while nothing holds it: a finger, the pointer, keyboard focus, the pause button,
    // a hidden tab, or the gallery being out of sight.
    const holds = new Set(["away"]);
    let active = 0;
    let timer = 0;
    const turn = (steps: number, duration = QUICK_MS) => {
      if (!motionQuery.matches) return;
      active = performance.now();
      turned += steps;
      fly(resting(), duration);
    };
    const tick = () => {
      timer = 0;
      if (holds.size) return;
      const left = active + REST_MS - performance.now();
      if (left < 30) turn(1, CALM_MS);
      timer = window.setTimeout(tick, left < 30 ? REST_MS : left);
    };
    const touch = () => {
      active = performance.now();
      if (!timer && !holds.size) timer = window.setTimeout(tick, REST_MS);
    };
    const hold = (reason: string, on: boolean) => {
      if (holds.has(reason) === on) return;
      if (on) holds.add(reason);
      else holds.delete(reason);
      touch();
    };

    const part = addPart(
      trackNode,
      {
        measure: ({ scroll }) => {
          start = trackNode.getBoundingClientRect().top + scroll - HEADER;
          distance = Math.max(1, trackNode.offsetHeight - stageNode.offsetHeight);
          pitch = Math.max(1, cards[0].offsetWidth * (held ? 1.1 : 1.017));
        },
        // A jump from far away arrives already in place.
        arrive: ({ scroll }) => {
          scrolled = scroll;
          if (flight || finger || !motionQuery.matches) return;
          shown = resting();
          speed = 0;
          place(shown);
          report(shown);
        },
        draw: (view) => {
          if (!motionQuery.matches) return false;
          if (view.scrolledAt !== scrolledAt) touch();
          scrolledAt = view.scrolledAt;
          scrolled = view.scroll;
          if (finger?.moving) {
            place(shown);
            return false;
          }
          if (!held) return false;

          const still = view.now - scrolledAt > STILL_MS;
          const target = still ? resting() : turned + fromScroll();
          if (flight?.to === target) return !still;
          land();
          if (Math.abs(shown - target) < 0.0004 && Math.abs(speed) < 0.00001) {
            if (shown !== target) place((shown = target));
            speed = 0;
            if (still) markMoving(false);
            return !still;
          }
          ({ position: shown, speed } = spring(shown, speed, target, still ? SETTLE_MS : TRAIL_MS, view.elapsed));
          markMoving(true);
          place(shown);
          report(shown);
          return true;
        },
      },
      "25% 0px",
    );

    // Swipes. The browser keeps vertical panning (touch-action in globals.css) and cancels the pointer for it.
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || !event.isPrimary) return;
      hold("touch", true);
      if (rowNode.contains(event.target as Node)) {
        const trail = [{ x: event.clientX, at: event.timeStamp }];
        finger = { x: event.clientX, y: event.clientY, from: 0, moving: false, trail };
      }
    };
    const onMove = (event: PointerEvent) => {
      if (!finger || !event.isPrimary) return;
      const across = event.clientX - finger.x;
      if (!finger.moving) {
        if (Math.abs(across) < SWIPE_PX || Math.abs(across) < Math.abs(event.clientY - finger.y)) return;
        land();
        markMoving(true);
        finger.from = shown;
        finger.moving = true;
      }
      // Counted from where the finger went down: a fast flick on a busy phone may arrive as a single move.
      const rest = resting();
      const pulled = across - Math.sign(across) * SWIPE_PX;
      shown = clamp(finger.from - pulled / pitch, rest - 1, rest + 1);
      finger.trail = [...finger.trail.slice(-4), { x: event.clientX, at: event.timeStamp }];
      part.wake();
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || !event.isPrimary) return;
      hold("touch", false);
      const swipe = finger;
      finger = null;
      if (!swipe?.moving) return;
      const first = swipe.trail.at(0);
      const final = swipe.trail.at(-1);
      const fresh = first && final && final.at > first.at && event.timeStamp - final.at < 80;
      speed = fresh ? clamp((first.x - final.x) / (final.at - first.at) / pitch, -0.012, 0.012) : 0;
      // Where the card is heading decides, so a short quick flick turns the ring as well as a long drag.
      const heading = shown + speed * 160 - resting();
      const steps = event.type === "pointercancel" || Math.abs(heading) < SWIPE_SHARE ? 0 : Math.sign(heading);
      turn(steps);
    };

    // A pointer that ends up on a card because the page scrolled below it is not pointing at anything.
    let mouse: { x: number; y: number } | null = null;
    const onHover = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const moved = mouse && (mouse.x !== event.screenX || mouse.y !== event.screenY);
      mouse = { x: event.screenX, y: event.screenY };
      if (moved) hold("pointer", Boolean((event.target as Element).closest("[data-gallery-item], [data-gallery-controls]")));
    };
    const onLeave = () => hold("pointer", false);
    const onFocusIn = (event: FocusEvent) => hold("focus", (event.target as Element).matches(":focus-visible"));
    const onFocusOut = () => hold("focus", false);
    const onTab = () => hold("hidden", document.hidden);

    const inView = new IntersectionObserver(([entry]) => hold("away", entry.intersectionRatio < 0.5), { threshold: 0.5 });
    inView.observe(rowNode);
    stageNode.addEventListener("pointerdown", onDown, { passive: true });
    stageNode.addEventListener("pointermove", onHover, { passive: true });
    stageNode.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    trackNode.addEventListener("focusin", onFocusIn);
    trackNode.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", onTab);

    const choose = () => {
      land();
      held = heldQuery.matches;
      hold("reduced", !motionQuery.matches);
      if (motionQuery.matches) {
        shown = resting();
        speed = 0;
        place(shown);
        report(shown);
      } else {
        cards.forEach((card) => card.removeAttribute("style"));
      }
    };
    choose();
    heldQuery.addEventListener("change", choose);
    motionQuery.addEventListener("change", choose);

    api.current = {
      turn,
      goTo: (index) => turn(wrap(index - front, count)),
      pause: (on) => hold("button", on),
    };

    // Decode the pictures one by one, after the hero has made its entrance, and only while the page stands still.
    const waiting = Array.from(rowNode.querySelectorAll("img"));
    let gone = false;
    let warming = 0;
    const warmUp = async () => {
      const image = pageIsStill() ? waiting.shift() : null;
      if (image) {
        image.loading = "eager";
        await image.decode().catch(() => {});
      }
      if (waiting.length && !gone) warming = window.setTimeout(warmUp, image ? 40 : 300);
    };
    warming = window.setTimeout(warmUp, 1800);

    return () => {
      land();
      part.remove();
      inView.disconnect();
      window.clearTimeout(timer);
      gone = true;
      window.clearTimeout(warming);
      stageNode.removeEventListener("pointerdown", onDown);
      stageNode.removeEventListener("pointermove", onHover);
      stageNode.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      trackNode.removeEventListener("focusin", onFocusIn);
      trackNode.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", onTab);
      heldQuery.removeEventListener("change", choose);
      motionQuery.removeEventListener("change", choose);
    };
  }, [track, row, onFront]);

  return {
    paused,
    turn: useCallback((steps: number) => api.current?.turn(steps), []),
    goTo: useCallback((index: number) => api.current?.goTo(index), []),
    togglePause: useCallback(() => {
      setPaused(!paused);
      api.current?.pause(!paused);
    }, [paused]),
  };
}
