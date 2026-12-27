"use client";

import { useEffect, useRef } from "react";
import { pageIsStill } from "@/lib/frames";

/* Die-cut stickers, each one an object from Anjas's own projects. Same line, face and feet throughout. */
export type MascotVariant =
  | "laptop"
  | "parcel"
  | "container"
  | "bowl"
  | "sprout"
  | "booking"
  | "letter"
  | "medal"
  | "decoy";

const INK = "#1c2032";
const INDIGO = "#8b95f8";
const PALE_INDIGO = "#a9b1fb";
const SKY = "#00b0f4";
const GREEN = "#57f287";
const ORANGE = "#fda220";
const PAPER = "#f1f2ff";

/** Colour sits slightly off the outline, like a print that slipped. */
function Shape({ d, fill }: { d: string; fill: string }) {
  return (
    <>
      <path d={d} fill="#fff" stroke="none" />
      <path d={d} fill={fill} stroke="none" transform="translate(2.3 2.1)" />
      <path d={d} />
    </>
  );
}

function Face({ x, y }: { x: number; y: number }) {
  return (
    <>
      <g data-gaze="">
        <g data-eyes="" fill={INK} stroke="none">
          <circle cx={x - 8.6} cy={y} r="2.7" />
          <circle cx={x + 8.4} cy={y + 0.3} r="2.6" />
        </g>
      </g>
      <path d={`M${x - 3.4} ${y + 5.6}c1.9 1.9 4.9 1.9 6.8-.2`} />
    </>
  );
}

function Legs({ left = 38, right = 57.6, y = 78 }: { left?: number; right?: number; y?: number }) {
  return (
    <path
      d={`M${left} ${y}c-.7 4 0 8-.3 12.2c-1.9.5-3.9.6-5.7.2M${right} ${y}c.6 4-.1 8 .3 12.1c1.9.6 3.8.6 5.7.3`}
    />
  );
}

const art: Record<MascotVariant, React.ReactNode> = {
  laptop: (
    <>
      <Legs left={37} right={59} />
      <g data-trick="nod">
        <Shape
          fill={INDIGO}
          d="M19.6 31.4c.2-3.8 2-5.6 5.8-5.8c15-.8 30-.9 45-.2c3.8.2 5.6 2 5.8 5.8c.6 10.2.6 20.4.1 30.6c-.2 3.6-2 5.4-5.6 5.6c-15.2.8-30.4.8-45.6 0c-3.6-.2-5.4-2-5.6-5.6c-.5-10.2-.5-20.2.1-30.4Z"
        />
        <Face x={48} y={44} />
      </g>
      <Shape
        fill="#434a6b"
        d="M12.4 69.4c23.6-1.4 47.6-1.3 71.4.2c.9 5-1.6 9-6.4 9.3c-19.6 1-39 1-58.6-.1c-4.8-.3-7.4-4.4-6.4-9.4Z"
      />
      <path d="M41 70.2c4.4 2 9.8 2 14.2.1" stroke="#fff" strokeWidth="2.4" />
    </>
  ),
  parcel: (
    <>
      <Legs />
      <g data-trick="pop">
        <g transform="translate(48 18) rotate(9) scale(1.15) translate(-48 -19)">
          <Shape
            fill="#5865f2"
            d="M43.8 8.6c2.8-.4 5.6-.4 8.4 0c.3 2.1.3 4.1.1 6.2c2.1-.2 4.1-.2 6.2.1c.4 2.8.4 5.6 0 8.4c-2.1.3-4.1.3-6.2.1c.2 2.1.2 4.1-.1 6.2c-2.8.4-5.6.4-8.4 0c-.3-2.1-.3-4.1-.1-6.2c-2.1.2-4.1.2-6.2-.1c-.4-2.8-.4-5.6 0-8.4c2.1-.3 4.1-.3 6.2-.1c-.2-2.1-.2-4.1.1-6.2Z"
          />
        </g>
      </g>
      <g data-trick="flap-left">
        <Shape
          fill="#fdb750"
          d="M22.2 45c-3-3.8-6-7.2-9.6-10.2c7-1.7 14.4-2.3 21.8-2c2.8 3.9 5 7.6 6.8 11.6c-6.4-.1-12.6.1-19 .6Z"
        />
      </g>
      <g data-trick="flap-right">
        <Shape
          fill="#fdb750"
          d="M74 45c3-3.8 5.8-7.2 9.4-10.3c-7-1.6-14.4-2.2-21.8-1.9c-2.8 3.9-5 7.6-6.7 11.6c6.4-.1 12.8.1 19.1.6Z"
        />
      </g>
      <Shape
        fill={ORANGE}
        d="M22 45.2c17.4-1.1 34.8-1.1 52.2 0c.9 11.4.7 22.4-.4 33.6c-17 1.4-34.2 1.4-51.2 0c-1.2-11.2-1.4-22.4-.6-33.6Z"
      />
      <Face x={48} y={59} />
    </>
  ),
  container: (
    <>
      <Legs left={36} right={60} y={77} />
      <Shape
        fill={SKY}
        d="M12.6 35.4c23.6-1.2 47.2-1.2 70.8 0c1 13.8 1 27.6 0 41.4c-23.6 1.3-47.2 1.3-70.8 0c-1-13.8-1-27.6 0-41.4Z"
      />
      <path d="M20.8 40.4c.4 10.8.4 21 0 31.6M28 40.2c.4 10.8.4 21.2 0 32M68 40.2c-.4 10.8-.4 21.2 0 32M75.2 40.4c-.4 10.8-.4 21 0 31.6" />
      <path
        d="M12.4 35.4h4.4M79.2 35.4h4.4M12.4 76.8h4.4M79.2 76.8h4.4"
        strokeWidth="6.5"
        strokeLinecap="butt"
      />
      <Face x={48} y={49} />
      <path
        data-trick="draw"
        pathLength={1}
        d="M34.4 65.4c1.8.2 3.6.1 5.4-.1l2.8-5l4.2 9.6l3.6-7.8l2 3.2c3.2.3 6.2.3 9.2 0"
      />
    </>
  ),
  bowl: (
    <>
      <Legs left={39} right={57} y={79} />
      <g data-trick="hop">
        <Shape fill={GREEN} d="M41.4 40c-6-9-4.6-18.4 3.2-25.8c7 8 7.6 17.4 1.8 25.8Z" />
        <path d="M43.9 22.4c-.3 5-.2 9.4-.3 14" />
      </g>
      <g data-trick="hop-late">
        <Shape fill={ORANGE} d="M57.6 50c.2-9.8 3-18.2 8.4-25.6c6 6.2 8 15.4 6 25.6Z" />
        <path d="M63.2 36.4c1.8.5 3.4.5 5.2.1M61 43.4c1.6.4 3 .4 4.6.1" />
      </g>
      <Shape fill={PAPER} d="M23.6 51c.6-12.4 9-19 20.4-18.2c10.6.7 16.8 7.2 17.8 18.2Z" />
      <Shape
        fill={INDIGO}
        d="M16.4 50.2c21-1.5 42.2-1.5 63.2 0c-.4 15.2-8.8 26.4-22 29.4c-6.4 1-12.8 1-19.2 0c-13.2-3-21.6-14.2-22-29.4Z"
      />
      <Face x={48} y={61} />
    </>
  ),
  sprout: (
    <>
      <Legs left={38.6} right={57.2} y={79} />
      <g data-trick="grow">
        <path d="M48.6 48c-1-7.6.2-15-.7-22.6" />
        <Shape fill={GREEN} d="M47.8 36.6c-8.4 2-16.4-1.8-19.8-11.2c9.4-3 18 1.6 19.8 11.2Z" />
        <Shape fill={GREEN} d="M48.2 27c.4-9.6 8.4-16 19.6-14.6c.4 10.2-7.8 17-19.6 14.6Z" />
      </g>
      <Shape
        fill={INDIGO}
        d="M28.4 56c1 8.2 2.5 15.8 5 23.2c9.8 1.5 19.6 1.5 29.4 0c2.6-7.4 4.1-15 5-23.2Z"
      />
      <Shape
        fill={PALE_INDIGO}
        d="M24.8 47c15.4-1.4 31-1.3 46.5.1c1.3 2.8 1.2 6.4-.1 9.2c-15.4 1.3-30.8 1.3-46.2.1c-1.5-2.8-1.5-6.5-.2-9.4Z"
      />
      <Face x={48} y={65.4} />
    </>
  ),
  booking: (
    <>
      <Legs left={50} right={65} y={74} />
      <Shape
        fill={GREEN}
        d="M19.6 40.2c.6-9.6 6.2-14.8 15.8-15.4c8.4-.5 16.8-.5 25.2 0c9.6.6 15.2 5.8 15.8 15.4c.4 6.8.4 13.4-.1 20.2c-.7 9.4-6.2 14.4-15.5 15c-6 .4-12 .5-18 .3c-3.8 4.2-8.4 7-14 8.4c1.7-3.2 2.3-6.2 1.9-9.6c-6.6-1.8-10.4-6.6-11-14.2c-.6-6.8-.5-13.4-.1-20.1Z"
      />
      <path d="M36.2 19.8c.3 3.2.3 6.2 0 9.4M59.8 19.8c.3 3.2.3 6.2 0 9.4" />
      <Face x={48} y={42.6} />
      <path data-trick="draw" pathLength={1} d="M33.6 62.4l5.2 5l11-11.2" />
      <path data-trick="draw-late" pathLength={1} d="M46.8 65.6l2.4 2.2l11.4-11.6" />
    </>
  ),
  letter: (
    <>
      <Legs left={37} right={59} y={77} />
      <Shape fill={PALE_INDIGO} d="M16.8 49c9.4-9.4 19.6-17.6 31-24.8c11.6 7.2 22 15.4 31.4 24.8Z" />
      <g data-trick="slide">
        <Shape
          fill={PAPER}
          d="M26.4 20.6c14.4-.9 28.8-.9 43.2 0c.8 14.4.7 28.6 0 43c-14.4.9-28.8.9-43.2 0c-.8-14.4-.8-28.6 0-43Z"
        />
        <Face x={48} y={33.6} />
      </g>
      <Shape
        fill={INDIGO}
        d="M16.4 48.6c9.4 7.8 19.8 14.2 31.4 19c11.8-4.8 22.2-11.2 31.8-19c.8 9.8.7 19.4-.2 29c-21 1.4-41.8 1.4-62.8 0c-1-9.6-1.1-19.2-.2-29Z"
      />
      <path d="M18.2 76.8c6-5 12.2-9.6 18.8-13.8M77.8 76.8c-6-5-12.2-9.6-18.8-13.8" />
    </>
  ),
  medal: (
    <>
      <Legs left={39.4} right={56.8} y={77.6} />
      <g data-trick="nod">
        <Shape fill={INDIGO} d="M24.8 7.4c6.2-.7 12.4-.7 18.6 0c2.8 8.4 6 16.2 9.8 23.8c-4.4 2.8-9 5.2-14 7c-6-9.8-10.8-20-14.4-30.8Z" />
        <Shape fill={PALE_INDIGO} d="M71.2 7.6c-6.2-.8-12.4-.8-18.6-.1c-2.8 8.4-6 16.1-9.8 23.7c4.4 2.8 9 5.2 14 7c6-9.8 10.8-19.9 14.4-30.6Z" />
        <Shape
          fill="#fdb750"
          d="M47.8 29.8c14.4-.2 25.2 10 25.2 24.4c0 14.2-10.8 24.8-25 24.8c-14.4.1-25.2-10.4-25.2-24.6c0-14.4 10.8-24.4 25-24.6Z"
        />
        <Face x={48} y={51.6} />
        <path d="M33.4 64c2.8 3.8 6.4 6.2 11 7.2" stroke="#fff" strokeWidth="2.4" />
      </g>
    </>
  ),
  decoy: (
    <>
      <Legs left={43} right={60} y={77.6} />
      <Shape
        fill={PALE_INDIGO}
        d="M17.4 51.4c9.6-4.4 20.6-5 31.8-3.2c8.2 1 15.2-.6 21.2-4.6c4.4-3 8-6.6 11-10.6c5.2 9.8 6 21.4 1.4 31c-4.8 10-15.4 15-31.6 15c-21.2.2-36-8.4-33.8-27.6Z"
      />
      <path d="M50 60.6c5.2 6.4 14.4 6.4 20.4-.6" />
      <g data-trick="nod">
        <Shape
          fill={GREEN}
          d="M36.4 12.6c12-.2 20.4 8.2 20.4 19.8c0 8.4-3.2 14.6-5.6 22.4c-9.6 2.6-19.4 2.8-29 .4c-2.6-8-5.8-14.4-5.8-22.6c0-11.6 8.2-19.8 20-20Z"
        />
        <Face x={36.4} y={29.4} />
        <Shape
          fill={ORANGE}
          d="M25.6 37.2c7-2.8 14.4-2.8 21.4 0c1.8 4.4-2.8 8.8-10.8 9c-7.8-.2-12.4-4.6-10.6-9Z"
        />
        <path d="M28.8 40.8c5 1.5 10.2 1.5 15 0" />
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
 * Stands on an edge of its parent. It climbs up once when scrolled into view, watches the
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

    // A trick redraws the sticker, so it waits until nothing else on the page is moving.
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
      <svg
        viewBox="0 0 96 93"
        fill="none"
        stroke={INK}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-full w-full overflow-visible"
      >
        <g data-sticker-edge="">{art[variant]}</g>
        {art[variant]}
      </svg>
    </div>
  );
}
