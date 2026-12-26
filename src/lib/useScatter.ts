import { useEffect, type RefObject } from "react";

const REACH = 150;
const MAX_PUSH = 12;

/**
 * Moves every [data-doodle] inside `ref`: it sways with the page scroll and steps away from the pointer.
 * [data-doodle="turn"] turns with the scroll instead and ignores the pointer.
 * Nothing runs while the visitor is still, off screen, or has asked for reduced motion.
 */
export function useScatter(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const doodles = Array.from(root.querySelectorAll<HTMLElement>("[data-doodle]"));
    let frame = 0;
    let pointerX = Number.NEGATIVE_INFINITY;
    let pointerY = Number.NEGATIVE_INFINITY;

    const draw = () => {
      frame = 0;
      const anchors = doodles.map((doodle) => doodle.parentElement?.getBoundingClientRect());
      const scroll = window.scrollY;

      doodles.forEach((doodle, index) => {
        const anchor = anchors[index];
        if (!anchor) return;
        const dx = anchor.left + anchor.width / 2 - pointerX;
        const dy = anchor.top + anchor.height / 2 - pointerY;
        const distance = Math.hypot(dx, dy) || 1;
        const pinned = doodle.dataset.doodle === "turn" || !Number.isFinite(distance);
        const push = pinned ? 0 : Math.max(0, 1 - distance / REACH) * MAX_PUSH;
        const x = push ? (dx / distance) * push : 0;
        const y = push ? (dy / distance) * push : 0;
        // The ring keeps turning; marks only sway, so a plus never ends up reading as a cross.
        const turn =
          doodle.dataset.doodle === "turn"
            ? scroll * 0.07
            : Math.sin(scroll * 0.009 + index) * 16 + push * 2;
        doodle.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(1)}deg)`;
      });
    };

    const queue = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };
    const followPointer = (event: PointerEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      queue();
    };

    const stop = () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("pointermove", followPointer);
      window.removeEventListener("pointerdown", followPointer);
    };

    const observer = new IntersectionObserver(([entry]) => {
      stop();
      if (!entry.isIntersecting) return;
      window.addEventListener("scroll", queue, { passive: true });
      window.addEventListener("pointermove", followPointer, { passive: true });
      window.addEventListener("pointerdown", followPointer, { passive: true });
      queue();
    });
    observer.observe(root);

    return () => {
      observer.disconnect();
      stop();
      window.cancelAnimationFrame(frame);
    };
  }, [ref]);
}
