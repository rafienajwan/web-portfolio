import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { createCountdown } from "./countdown";
import { clamp, placeOf, slipsBehind, wrap } from "./deck";
import { pageIsStill } from "./frames";

const MOTION_OK = "(prefers-reduced-motion: no-preference)";

/** The next card comes to the front after this long. The bar in its dot fills up meanwhile. */
const REST_MS = 5000;
/** How long the cards take to change places: on their own, and after an arrow, a dot, a key or a swipe. */
const CALM_MS = 900;
const QUICK_MS = 520;

/** Sideways travel before a touch counts as a swipe. */
const SWIPE_PX = 6;
/** A swipe across this share of the card, or a flick this fast in px per ms, changes the card. */
const SWIPE_SHARE = 0.24;
const FLICK = 0.35;

interface GalleryApi {
  turn: (steps: number) => void;
  goTo: (index: number) => void;
  pause: (on: boolean) => void;
}

interface GalleryOptions {
  /** Holds the cards and their controls. */
  gallery: RefObject<HTMLElement | null>;
  /** Holds one [data-gallery-item] per card, each with a [data-gallery-card] inside. */
  row: RefObject<HTMLElement | null>;
  /** Called when another card comes to the front, never per frame. */
  onFront: (index: number) => void;
}

const looks = (card: HTMLElement) => {
  const { transform, opacity } = getComputedStyle(card);
  return { transform, opacity };
};

/**
 * Moves the deck of project cards. The next card comes to the front by itself every few seconds, and the visitor
 * can change cards at any time with a swipe, the arrows, the dots or the keys.
 *
 * It neither listens to the page scroll nor touches it: the gallery scrolls by like any other part of the page.
 * globals.css says where a card lies in each place. A change of places is handed to the browser as finished
 * animations of transform and opacity, from where a card is to where it belongs. Only a finger moves cards itself.
 */
export function useGallery({ gallery, row, onFront }: GalleryOptions) {
  const api = useRef<GalleryApi | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const galleryNode = gallery.current;
    const rowNode = row.current;
    if (!galleryNode || !rowNode) return;

    const items = Array.from(rowNode.querySelectorAll<HTMLElement>("[data-gallery-item]"));
    const cards = Array.from(rowNode.querySelectorAll<HTMLElement>("[data-gallery-card]"));
    const fills = Array.from(galleryNode.querySelectorAll<HTMLElement>("[data-gallery-fill]"));
    const count = cards.length;
    const motionQuery = window.matchMedia(MOTION_OK);

    let front = 0;
    let moves: Animation[] = [];
    let layers = 0;
    let frame = 0;

    const countdown = createCountdown(
      () => fills[front].animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], { duration: REST_MS, fill: "forwards" }),
      () => move(1, CALM_MS),
    );

    // Stickers read this: a card sliding under a still pointer is not a visitor pointing at it.
    const markMoving = (moving: boolean) => void rowNode.toggleAttribute("data-moving", moving);

    /** Takes back everything written on the cards, so each lies where its place says. */
    const settle = () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(layers);
      moves.forEach((animation) => animation.cancel());
      moves = [];
      cards.forEach((card) => card.removeAttribute("style"));
      items.forEach((item) => (item.style.zIndex = ""));
      markMoving(false);
    };

    /** Brings the card `steps` further to the front. With 0 steps the cards return from a swipe that changed its mind. */
    const move = (steps: number, duration: number) => {
      if (!motionQuery.matches) return;
      const left = front;
      const before = cards.map((card, index) => ({ ...looks(card), place: placeOf(index, front, count) }));
      settle();
      front = (((front + steps) % count) + count) % count;
      items.forEach((item, index) => (item.dataset.place = placeOf(index, front, count)));

      const easing = steps && duration === CALM_MS ? "cubic-bezier(0.4, 0, 0.15, 1)" : "cubic-bezier(0.2, 0.6, 0.2, 1)";
      moves = cards.flatMap((card, index) => {
        const from = before[index];
        const to = looks(card);
        const place = placeOf(index, front, count);
        const fade = slipsBehind(from.place, place)
          ? [{ opacity: from.opacity }, { opacity: 0, offset: 0.38 }, { opacity: 0, offset: 0.62 }, { opacity: to.opacity }]
          : place === "front"
            ? // Solid early, so the card behind it does not show through.
              [{ opacity: from.opacity }, { opacity: 1, offset: 0.22 }, { opacity: 1 }]
            : [{ opacity: from.opacity }, { opacity: to.opacity }];
        return [
          card.animate([{ transform: from.transform }, { transform: to.transform }], { duration, easing }),
          card.animate(fade, { duration }),
        ];
      });
      if (front !== left) {
        // The leaving card stays on top until it is invisible, then it goes behind the others.
        items[left].style.zIndex = "4";
        layers = window.setTimeout(() => (items[left].style.zIndex = ""), duration / 2);
        onFront(front);
        countdown.restart();
      }
      moves[0].onfinish = () => {
        moves = [];
        markMoving(false);
      };
      markMoving(true);
    };

    // Swipes. The browser keeps vertical panning (touch-action in globals.css) and cancels the pointer for it.
    let finger: { x: number; y: number; moving: boolean; trail: { x: number; at: number }[]; from: DOMMatrix[]; seen: number[] } | null = null;
    let pulled = 0;
    const draw = () => {
      if (!finger) return;
      const share = clamp(-pulled / (cards[front].offsetWidth * 0.75), -1, 1);
      const coming = (front + (share > 0 ? 1 : count - 1)) % count;
      cards.forEach((card, index) => {
        const { e: x, a: scale } = finger!.from[index];
        const near = index === coming ? Math.abs(share) * 0.8 : 0;
        const shift = index === front ? x + pulled : x * (1 - near);
        card.style.transform = `translate3d(${shift.toFixed(1)}px, 0px, 0px) scale(${(scale + (1 - scale) * near).toFixed(4)})`;
        const seen = finger!.seen[index];
        card.style.opacity = (index === front ? seen * (1 - 0.6 * Math.abs(share)) : seen + (1 - seen) * near).toFixed(3);
      });
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || !event.isPrimary || !motionQuery.matches) return;
      countdown.hold("touch", true);
      if (!rowNode.contains(event.target as Node)) return;
      finger = { x: event.clientX, y: event.clientY, moving: false, trail: [{ x: event.clientX, at: event.timeStamp }], from: [], seen: [] };
    };
    const onMove = (event: PointerEvent) => {
      if (!finger || !event.isPrimary) return;
      const across = event.clientX - finger.x;
      if (!finger.moving) {
        if (Math.abs(across) < SWIPE_PX || Math.abs(across) < Math.abs(event.clientY - finger.y)) return;
        const now = cards.map(looks);
        settle();
        finger.moving = true;
        finger.from = now.map(({ transform }) => new DOMMatrix(transform));
        finger.seen = now.map(({ opacity }) => Number(opacity));
        markMoving(true);
      }
      pulled = across - Math.sign(across) * SWIPE_PX;
      finger.trail = [...finger.trail.slice(-4), { x: event.clientX, at: event.timeStamp }];
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(draw);
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerType === "mouse" || !event.isPrimary) return;
      const swipe = finger;
      if (swipe?.moving) {
        draw();
        const first = swipe.trail[0];
        const last = swipe.trail[swipe.trail.length - 1];
        const fresh = last.at > first.at && event.timeStamp - last.at < 80;
        const speed = fresh ? (first.x - last.x) / (last.at - first.at) : 0;
        const share = -pulled / cards[front].offsetWidth;
        // Where the card is heading decides, so a short quick flick changes it as well as a long drag.
        const heading = Math.abs(speed) > FLICK ? Math.sign(speed) : Math.abs(share) > SWIPE_SHARE ? Math.sign(share) : 0;
        finger = null;
        move(event.type === "pointercancel" ? 0 : heading, QUICK_MS);
      }
      finger = null;
      countdown.hold("touch", false);
    };

    // A mouse that ends up on a card because the page scrolled below it is not pointing at anything,
    // so its place in the window is followed everywhere and only a real move counts.
    let mouse: { x: number; y: number } | null = null;
    const onHover = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const moved = mouse && (mouse.x !== event.clientX || mouse.y !== event.clientY);
      mouse = { x: event.clientX, y: event.clientY };
      if (!moved || !(event.target instanceof Element)) return;
      countdown.hold("pointer", event.target.closest("[data-gallery-item], [data-gallery-controls]") !== null);
    };
    const onLeave = () => countdown.hold("pointer", false);
    const onFocusIn = (event: FocusEvent) => countdown.hold("focus", (event.target as Element).matches(":focus-visible"));
    const onFocusOut = () => countdown.hold("focus", false);
    const onTab = () => countdown.hold("hidden", document.hidden);

    const inView = new IntersectionObserver(
      ([entry]) => {
        const away = entry.intersectionRatio < 0.5;
        // Back in view, the visitor gets the whole wait for the card in front.
        if (!away && motionQuery.matches) countdown.restart();
        countdown.hold("away", away);
      },
      { threshold: 0.5 },
    );
    const choose = () => {
      settle();
      countdown.hold("reduced", !motionQuery.matches);
      if (motionQuery.matches) countdown.restart();
      else countdown.stop();
    };
    countdown.hold("away", true);
    choose();
    inView.observe(rowNode);

    galleryNode.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointermove", onHover, { passive: true });
    galleryNode.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    galleryNode.addEventListener("focusin", onFocusIn);
    galleryNode.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", onTab);
    motionQuery.addEventListener("change", choose);

    const turn = (steps: number) => {
      if (steps) move(steps, QUICK_MS);
    };
    api.current = {
      turn,
      goTo: (index) => turn(wrap(index - front, count)),
      pause: (on) => countdown.hold("button", on),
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
      settle();
      countdown.stop();
      inView.disconnect();
      gone = true;
      window.clearTimeout(warming);
      galleryNode.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onHover);
      galleryNode.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      galleryNode.removeEventListener("focusin", onFocusIn);
      galleryNode.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", onTab);
      motionQuery.removeEventListener("change", choose);
    };
  }, [gallery, row, onFront]);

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
