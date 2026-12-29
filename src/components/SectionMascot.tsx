"use client";

import { useEffect, useId, useRef } from "react";
import { FIGURE_EDGE, FIGURES, type FigureName } from "@/data/figures";
import { addPart, pageIsStill } from "@/lib/frames";

/* Vinyl toys, each one an object from Anjas's own projects. Same face and feet throughout. */
export type MascotVariant = FigureName;

const TILE = 96 + 2 * FIGURE_EDGE;

/**
 * One layer of a character's picture. `trick` is what it does when the character plays, around the point `from` in the
 * 96 units of the drawing field.
 */
function Layer({ of, name, trick, from = "48px 48px" }: { of: FigureName; name: string; trick?: string; from?: string }) {
  const layers: readonly string[] = FIGURES[of];
  return (
    <g data-trick={trick} style={{ transformOrigin: from }}>
      <svg x={-FIGURE_EDGE} y={-FIGURE_EDGE} width={TILE} height={TILE} viewBox={`${layers.indexOf(name)} 0 1 1`}>
        <image href={`/assets/figures/${of}.webp`} width={layers.length} height="1" preserveAspectRatio="none" />
      </svg>
    </g>
  );
}

/** The two feet are one picture, shown in halves so that they can step in turn. */
function Legs({ of }: { of: FigureName }) {
  const layers: readonly string[] = FIGURES[of];
  return [0, 0.5].map((half) => (
    <g key={half} data-foot={half ? "right" : "left"}>
      <svg
        x={-FIGURE_EDGE + half * TILE}
        y={-FIGURE_EDGE}
        width={TILE / 2}
        height={TILE}
        viewBox={`${layers.indexOf("legs") + half} 0 0.5 1`}
      >
        <image href={`/assets/figures/${of}.webp`} width={layers.length} height="1" preserveAspectRatio="none" />
      </svg>
    </g>
  ));
}

/** They follow the pointer and blink around their own middle. */
function Eyes({ of, y }: { of: FigureName; y: number }) {
  return (
    <g data-gaze="">
      <g data-eyes="" style={{ transformOrigin: `48px ${y}px` }}>
        <Layer of={of} name="eyes" />
      </g>
    </g>
  );
}

/** A line that is drawn: the pen uncovers the finished layer. */
function Drawn({ of, name, line, trick }: { of: FigureName; name: string; line: string; trick: "draw" | "draw-late" }) {
  const id = useId();
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="96" height="96">
        <path data-trick={trick} pathLength={1} d={line} fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      </mask>
      <g mask={`url(#${id})`}>
        <Layer of={of} name={name} />
      </g>
    </>
  );
}

const art: Record<FigureName, React.ReactNode> = {
  laptop: (
    <>
      <Legs of="laptop" />
      <g data-trick="nod" style={{ transformOrigin: "48px 69px" }}>
        <Layer of="laptop" name="lid" />
        <Eyes of="laptop" y={44} />
      </g>
      <Layer of="laptop" name="base" />
    </>
  ),
  parcel: (
    <>
      <Legs of="parcel" />
      <Layer of="parcel" name="box" />
      <Layer of="parcel" name="cross" trick="pop" from="48px 18px" />
      <Layer of="parcel" name="left" trick="flap-left" from="23px 45px" />
      <Layer of="parcel" name="right" trick="flap-right" from="73px 45px" />
      <Eyes of="parcel" y={59} />
    </>
  ),
  container: (
    <>
      <Legs of="container" />
      <Layer of="container" name="box" />
      <Eyes of="container" y={48.6} />
      <Drawn of="container" name="pulse" trick="draw" line="M31 67l9 0l3-6l4 10l4-8l2 3h13" />
    </>
  ),
  bowl: (
    <>
      <Legs of="bowl" />
      <Layer of="bowl" name="leaf" trick="hop" from="40px 46px" />
      <Layer of="bowl" name="carrot" trick="hop-late" from="63px 50px" />
      <Layer of="bowl" name="bowl" />
      <Eyes of="bowl" y={62} />
    </>
  ),
  sprout: (
    <>
      <Legs of="sprout" />
      <Layer of="sprout" name="pot" />
      <Layer of="sprout" name="plant" trick="grow" from="48px 50px" />
      <Eyes of="sprout" y={65.2} />
    </>
  ),
  booking: (
    <>
      <Legs of="booking" />
      <Layer of="booking" name="book" />
      <Eyes of="booking" y={39} />
      <Drawn of="booking" name="tick" trick="draw" line="M31 60l8 8l13-14" />
      <Drawn of="booking" name="tock" trick="draw-late" line="M44 63l6 5l13-14" />
    </>
  ),
  letter: (
    <>
      <Legs of="letter" />
      <Layer of="letter" name="back" />
      <g data-trick="slide">
        <Layer of="letter" name="paper" />
        <Eyes of="letter" y={33.6} />
      </g>
      <Layer of="letter" name="front" />
    </>
  ),
  medal: (
    <>
      <Legs of="medal" />
      <g data-trick="nod" style={{ transformOrigin: "48px 78px" }}>
        <Layer of="medal" name="medal" />
        <Eyes of="medal" y={52} />
      </g>
    </>
  ),
  decoy: (
    <>
      <Legs of="decoy" />
      <Layer of="decoy" name="body" />
      <g data-trick="nod" style={{ transformOrigin: "38px 52px" }}>
        <Layer of="decoy" name="head" />
        <Eyes of="decoy" y={29} />
      </g>
    </>
  ),
};

const TRICK_MS = 1100;

interface SectionMascotProps {
  variant: MascotVariant;
  /** "edge" stands on top of the parent, "floor" stands inside it on its bottom edge. */
  stand?: "edge" | "floor";
  className?: string;
}

/**
 * Walks on the spot on an edge of its parent. It climbs up once when scrolled into view, watches the
 * pointer, and does its trick when the visitor enters, taps or tabs into the nearest [data-mascot-host].
 */
export default function SectionMascot({
  variant,
  stand = "edge",
  className = "",
}: SectionMascotProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Nothing to draw: the browser runs the steps, and the frame loop marks the toy when it is out of sight.
    const steps = addPart(node, { draw: () => {} });
    const host = node.closest<HTMLElement>("[data-mascot-host]") ?? node;
    let trickTimer = 0;
    let climbTimer = 0;
    let frame = 0;

    const play = () => {
      if (trickTimer) return;
      host.dataset.playing = "";
      trickTimer = window.setTimeout(() => {
        delete host.dataset.playing;
        trickTimer = 0;
      }, TRICK_MS);
    };

    // A finger "enters" at the start of every swipe, so touch gets its trick from a tap instead.
    const greet = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && !host.closest("[data-moving]")) play();
    };

    // A trick redraws the character, so it waits until nothing else on the page is moving.
    const playWhenStill = () => {
      if (pageIsStill() && !host.closest("[data-moving]")) play();
      else climbTimer = window.setTimeout(playWhenStill, 300);
    };

    // Follows a mouse all the time and a finger only when it taps: a swipe or a scroll is no reason to look.
    const look = (event: MouseEvent) => {
      if (frame || (event.type === "pointermove" && (event as PointerEvent).pointerType !== "mouse")) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const box = node.getBoundingClientRect();
        const dx = event.clientX - (box.left + box.width / 2);
        const dy = event.clientY - (box.top + box.height / 2);
        const distance = Math.hypot(dx, dy) || 1;
        const reach = Math.min(1, distance / 140) * 3.2;
        node.style.setProperty("--gaze-x", `${((dx / distance) * reach).toFixed(1)}px`);
        node.style.setProperty("--gaze-y", `${((dy / distance) * reach).toFixed(1)}px`);
      });
    };

    if (node.getBoundingClientRect().top > window.innerHeight) node.dataset.climb = "waiting";

    const observer = new IntersectionObserver(
      ([entry]) => {
        window.removeEventListener("pointermove", look);
        window.removeEventListener("click", look);
        if (!entry.isIntersecting) return;
        window.addEventListener("pointermove", look, { passive: true });
        window.addEventListener("click", look, { passive: true });
        if (node.dataset.climb === "waiting") {
          node.dataset.climb = "done";
          climbTimer = window.setTimeout(playWhenStill, 520);
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);

    host.addEventListener("pointerenter", greet);
    host.addEventListener("click", play);
    host.addEventListener("focusin", play);

    return () => {
      steps.remove();
      observer.disconnect();
      window.clearTimeout(trickTimer);
      window.clearTimeout(climbTimer);
      window.cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", look);
      window.removeEventListener("click", look);
      host.removeEventListener("pointerenter", greet);
      host.removeEventListener("click", play);
      host.removeEventListener("focusin", play);
      delete host.dataset.playing;
    };
  }, []);

  return (
    <div
      ref={ref}
      data-section-mascot={variant}
      aria-hidden="true"
      className={`absolute z-20 h-16 w-16 select-none sm:h-[76px] sm:w-[76px] ${
        stand === "edge" ? "top-px -translate-y-full" : "bottom-0"
      } ${className}`}
    >
      <div data-turn="" className="h-full">
        <div data-waddle="">
          <svg viewBox="0 0 96 93" className="h-full w-full overflow-visible">
            {art[variant]}
          </svg>
        </div>
      </div>
    </div>
  );
}
