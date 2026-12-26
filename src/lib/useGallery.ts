import { useCallback, useEffect, useRef, type RefObject } from "react";

/* These match the layouts in globals.css ("Project gallery"). */
const HELD = "(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)";
const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** Height of the fixed header: the stage is held right below it. */
const HEADER = 72;

/* The held scroll is divided into rests, where one card stays in front, and eased moves between them. */
const EDGE_REST = 0.07;
const REST = 0.14;
/** Even a resting card keeps a little of the scroll, so the page never feels stuck. */
const DRIFT = 0.1;

/** How far, in milliseconds, the cards trail the scroll position. Lower is tighter. */
const TRAIL_MS = 85;
/** Once the page has been still this long, the nearest card settles in the exact middle, a little slower. */
const STILL_MS = 260;
const SETTLE_MS = 150;
/** Points along the swipe path that are handed to the browser. */
const SAMPLES = 96;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Which card is in front (0, 1, 2...) after `progress` (0 to 1) of the held scroll. */
function positionAt(progress: number, count: number) {
  const last = count - 1;
  const move = (1 - 2 * EDGE_REST - (count - 2) * REST) / last;
  let stepped = last;
  let from = EDGE_REST;
  for (let index = 0; index < last; index++) {
    if (progress < from + move) {
      const t = clamp((progress - from) / move, 0, 1);
      stepped = index + t * t * (3 - 2 * t);
      break;
    }
    from += move + REST;
  }
  return stepped * (1 - DRIFT) + progress * last * DRIFT;
}

/** How a card looks `offset` places away from the front: 0 is in front, 1 is the next one. */
function cardFrame(offset: number, held: boolean) {
  const side = clamp(offset, -1, 1);
  const away = Math.abs(side);
  return {
    transform: held
      ? `perspective(1400px) translate3d(${(clamp(offset, -2, 2) * 110).toFixed(3)}%, 0px, ${(-140 * away).toFixed(2)}px) rotateY(${(-14 * side).toFixed(3)}deg)`
      : `perspective(1100px) translate3d(${(-6 * side).toFixed(3)}%, 0px, ${(-70 * away).toFixed(2)}px) rotateY(${(-10 * side).toFixed(3)}deg)`,
    opacity: (1 - 0.4 * away).toFixed(3),
  };
}

/** The bar that grows out of a card's dot as the card comes to the front. */
function markFrame(offset: number) {
  const away = clamp(Math.abs(offset), 0, 1);
  return { transform: `scaleX(${(1 - 0.75 * away).toFixed(3)})`, opacity: (1 - away).toFixed(3) };
}

/* Scroll-driven animations are not in TypeScript's DOM types yet. */
interface ScrollDriven {
  ScrollTimeline?: new (options: { source: Element; axis: "inline" }) => AnimationTimeline;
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
 * Moves the project cards with the page scroll on larger screens and with a native swipe elsewhere.
 *
 * Page scroll: the cards follow like a damped spring, so the notches of a mouse wheel become one glide.
 * When the scrolling stops, the front card always comes to rest in the middle. The page itself stays put.
 * Swipe: the browser gets the whole path once and moves the cards itself, exactly with the finger.
 * Only transform and opacity change, straight on the cards, and everything stops once they have settled.
 */
export function useGallery({ track, row, onFront }: GalleryOptions) {
  const goToRef = useRef<(index: number) => void>(() => {});

  useEffect(() => {
    const trackNode = track.current;
    const rowNode = row.current;
    const stageNode = trackNode?.querySelector<HTMLElement>("[data-gallery-stage]");
    if (!trackNode || !rowNode || !stageNode) return;

    const items = Array.from(rowNode.querySelectorAll<HTMLElement>("[data-gallery-item]"));
    const cards = Array.from(rowNode.querySelectorAll<HTMLElement>("[data-gallery-card]"));
    const marks = Array.from(trackNode.querySelectorAll<HTMLElement>("[data-gallery-mark]"));
    const last = cards.length - 1;
    const { ScrollTimeline } = window as unknown as ScrollDriven;

    let front = -1;
    const report = (position: number) => {
      const nearest = Math.round(clamp(position, 0, last));
      if (nearest === front) return;
      front = nearest;
      onFront(nearest);
    };

    /** Writes one position straight to the cards. Cards that stay out of sight are skipped. */
    const drawn: number[] = [];
    const place = (position: number, held: boolean) => {
      cards.forEach((card, index) => {
        const offset = clamp(index - position, -2, 2);
        if (drawn[index] === offset) return;
        drawn[index] = offset;
        Object.assign(card.style, cardFrame(offset, held));
        Object.assign(marks[index].style, markFrame(offset));
      });
    };

    const hold = () => {
      let start = 0;
      let distance = 1;
      let shown = 0;
      let speed = 0;
      let frame = 0;
      let previous = 0;
      // Read when the scroll event fires, before anything on the page writes styles for this frame.
      // Reading it inside the frame loop would force a layout on every frame.
      let scrolled = window.scrollY;
      let scrolledAt = 0;

      const goal = () => positionAt(clamp((scrolled - start) / distance, 0, 1), cards.length);

      const draw = (now: number) => {
        const still = now - scrolledAt > STILL_MS;
        const target = still ? Math.round(goal()) : goal();
        const elapsed = previous ? Math.min(50, now - previous) : 1000 / 60;
        previous = now;

        // Critically damped spring: speed builds up and dies away without a kick or an overshoot.
        const stiffness = 2 / (still ? SETTLE_MS : TRAIL_MS);
        const gap = shown - target;
        const push = (speed + stiffness * gap) * elapsed;
        const fade = Math.exp(-stiffness * elapsed);
        speed = (speed - stiffness * push) * fade;
        shown = target + (gap + push) * fade;

        const settled = still && Math.abs(shown - target) < 0.0004 && Math.abs(speed) < 0.00001;
        if (settled) shown = target;
        place(shown, true);
        report(shown);
        if (settled) {
          frame = 0;
          previous = 0;
          speed = 0;
          delete rowNode.dataset.moving;
        } else {
          frame = window.requestAnimationFrame(draw);
        }
      };
      const jump = () => {
        window.cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
        speed = 0;
        scrolled = window.scrollY;
        shown = Math.round(goal());
        place(shown, true);
        report(shown);
        delete rowNode.dataset.moving;
      };
      const onScroll = () => {
        scrolled = window.scrollY;
        scrolledAt = performance.now();
        if (frame) return;
        // Stickers read this: a card sliding under a still pointer is not a visitor pointing at it.
        rowNode.dataset.moving = "";
        frame = window.requestAnimationFrame(draw);
      };
      const measure = () => {
        start = trackNode.getBoundingClientRect().top + window.scrollY - HEADER;
        distance = Math.max(1, trackNode.offsetHeight - stageNode.offsetHeight);
        jump();
      };

      // Off screen nothing listens and nothing runs. A jump from far away arrives already in place.
      const nearby = new IntersectionObserver(
        ([entry]) => {
          window.removeEventListener("scroll", onScroll);
          if (entry.isIntersecting) window.addEventListener("scroll", onScroll, { passive: true });
          jump();
        },
        { rootMargin: "25% 0px" },
      );
      const resized = new ResizeObserver(measure);
      measure();
      nearby.observe(trackNode);
      resized.observe(document.body);
      resized.observe(stageNode);

      goToRef.current = (index) => {
        window.scrollTo({ top: Math.round(start + (distance * index) / last), behavior: "smooth" });
      };

      return () => {
        nearby.disconnect();
        resized.disconnect();
        window.cancelAnimationFrame(frame);
        window.removeEventListener("scroll", onScroll);
        delete rowNode.dataset.moving;
      };
    };

    const swipe = () => {
      let pitch = 1;
      let frame = 0;
      let scrolled = rowNode.scrollLeft;
      let running: Animation[] = [];

      const draw = () => {
        frame = 0;
        place(scrolled / pitch, false);
      };
      const onScroll = () => {
        scrolled = rowNode.scrollLeft;
        report(scrolled / pitch);
        if (!running.length && !frame) frame = window.requestAnimationFrame(draw);
      };
      const measure = () => {
        pitch = Math.max(1, items[1] ? items[1].offsetLeft - items[0].offsetLeft : rowNode.clientWidth);
        running.forEach((animation) => animation.cancel());
        running = [];
        if (ScrollTimeline) {
          const end = (rowNode.scrollWidth - rowNode.clientWidth) / pitch;
          const path = Array.from({ length: SAMPLES + 1 }, (_, step) => (step / SAMPLES) * end);
          const options = {
            timeline: new ScrollTimeline({ source: rowNode, axis: "inline" }),
            fill: "both",
          } as KeyframeAnimationOptions;
          running = cards.flatMap((card, index) => [
            card.animate(path.map((position) => cardFrame(index - position, false)), options),
            marks[index].animate(path.map((position) => markFrame(index - position)), options),
          ]);
        }
        onScroll();
      };

      const resized = new ResizeObserver(measure);
      resized.observe(rowNode);
      rowNode.addEventListener("scroll", onScroll, { passive: true });

      goToRef.current = (index) => {
        rowNode.scrollTo({ left: pitch * index, behavior: "smooth" });
      };

      return () => {
        resized.disconnect();
        window.cancelAnimationFrame(frame);
        rowNode.removeEventListener("scroll", onScroll);
        running.forEach((animation) => animation.cancel());
      };
    };

    const heldQuery = window.matchMedia(HELD);
    const motionQuery = window.matchMedia(MOTION_OK);
    let stop = () => {};

    const choose = () => {
      stop();
      drawn.length = 0;
      [...cards, ...marks].forEach((node) => {
        node.style.transform = "";
        node.style.opacity = "";
      });
      goToRef.current = () => {};
      stop = !motionQuery.matches ? () => {} : heldQuery.matches ? hold() : swipe();
    };
    choose();
    heldQuery.addEventListener("change", choose);
    motionQuery.addEventListener("change", choose);

    // Fetch and decode every picture while the visitor is still in the hero, so none arrives mid-move.
    const warmUp = () => {
      rowNode.querySelectorAll("img").forEach((image) => {
        image.loading = "eager";
        image.decode().catch(() => {});
      });
    };
    const idle = "requestIdleCallback" in window ? window.requestIdleCallback(warmUp, { timeout: 1500 }) : 0;
    if (!idle) warmUp();

    return () => {
      stop();
      if (idle) window.cancelIdleCallback(idle);
      heldQuery.removeEventListener("change", choose);
      motionQuery.removeEventListener("change", choose);
    };
  }, [track, row, onFront]);

  return useCallback((index: number) => goToRef.current(index), []);
}
