import { useEffect, type RefObject } from "react";
import { addPart, follow } from "./frames";

const REACH = 150;
const MAX_PUSH = 12;
const LAG_MS = 90;

/**
 * Moves every [data-doodle] inside `ref`: it sways with the page scroll and steps away from the pointer.
 * [data-doodle="turn"] turns with the scroll instead and ignores the pointer.
 * Nothing runs while the visitor is still, off screen, or has asked for reduced motion.
 */
export function useScatter(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const doodles = Array.from(root.querySelectorAll<HTMLElement>("[data-doodle]"), (node) => ({
      node,
      turns: node.dataset.doodle === "turn",
      // The middle of its resting place, on the page rather than in the window.
      left: 0,
      top: 0,
      x: 0,
      y: 0,
      angle: Number.NaN,
    }));
    let pointer: { x: number; y: number } | null = null;

    const part = addPart(root, {
      measure: ({ scroll }) => {
        doodles.forEach((doodle) => {
          const box = doodle.node.parentElement?.getBoundingClientRect();
          if (!box) return;
          doodle.left = box.left + box.width / 2;
          doodle.top = box.top + box.height / 2 + scroll;
        });
      },
      draw: ({ scroll, elapsed, quiet }) => {
        if (quiet) return false;
        let moving = false;
        doodles.forEach((doodle, index) => {
          let x = 0;
          let y = 0;
          let push = 0;
          if (pointer && !doodle.turns) {
            const dx = doodle.left - pointer.x;
            const dy = doodle.top - scroll - pointer.y;
            const distance = Math.hypot(dx, dy) || 1;
            push = Math.max(0, 1 - distance / REACH) * MAX_PUSH;
            x = (dx / distance) * push;
            y = (dy / distance) * push;
          }
          // The ring keeps turning; marks only sway, so a plus never ends up reading as a cross.
          const angle = doodle.turns ? scroll * 0.07 : Math.sin(scroll * 0.009 + index) * 16 + push * 2;
          if (Number.isNaN(doodle.angle)) doodle.angle = angle;
          const far = Math.abs(doodle.x - x) + Math.abs(doodle.y - y) + Math.abs(doodle.angle - angle);
          if (far > 0.05) moving = true;
          doodle.x = far > 0.05 ? follow(doodle.x, x, elapsed, LAG_MS) : x;
          doodle.y = far > 0.05 ? follow(doodle.y, y, elapsed, LAG_MS) : y;
          doodle.angle = far > 0.05 ? follow(doodle.angle, angle, elapsed, LAG_MS) : angle;
          doodle.node.style.transform = `translate(${doodle.x.toFixed(1)}px, ${doodle.y.toFixed(1)}px) rotate(${doodle.angle.toFixed(2)}deg)`;
        });
        return moving;
      },
    });

    const followPointer = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      part.wake();
    };
    window.addEventListener("pointermove", followPointer, { passive: true });
    window.addEventListener("pointerdown", followPointer, { passive: true });

    return () => {
      part.remove();
      window.removeEventListener("pointermove", followPointer);
      window.removeEventListener("pointerdown", followPointer);
    };
  }, [ref]);
}
