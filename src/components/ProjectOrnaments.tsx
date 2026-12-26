"use client";

import { useRef } from "react";
import { useScatter } from "@/lib/useScatter";

/* Pen marks in the same line as the stickers, each borrowed from one of the projects. */
const marks = {
  star: "M16 5.5c.4 7 .3 14-.2 21M6.5 10.8c6.2 3.8 12.6 7.2 19 10.6M25.6 10.4c-6.4 3.8-12.8 7.4-19.2 11.2",
  plus: "M16 7.5c.3 5.8.3 11.4 0 17M7.6 16.2c5.8-.4 11.4-.4 17 0",
  leaf: "M7 25c-1.4-10.6 5.6-18.4 18.6-18.6c.6 12.4-7.2 19.8-18.6 18.6ZM7.4 24.6c4-4.8 7.8-8.4 12-11.6",
  tick: "M6.8 17.4c2.4 2 4.4 4 6.2 6.2c3.6-6 7.6-10.8 12.6-15.6",
  pulse: "M2.6 17.6c2.4.2 4.6.1 6.8-.1l3-7.4l5.4 14l3.2-8.2l2 1.9c2.2.1 4.2.1 6.2-.1",
  cursor: "M8 5.8c5.6 3.6 11 7.4 16.2 11.6c-2.8.2-5.2.6-7.6 1.2c-1.4 2.2-2.6 4.4-3.6 7c-2.2-6.6-3.8-13.2-5-19.8Z",
} as const;

export type Mark = keyof typeof marks;

export function Doodle({ mark, className = "h-6 w-6" }: { mark: Mark; className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d={marks[mark]} />
    </svg>
  );
}

const field: { mark: Mark; place: string; size: string }[] = [
  { mark: "star", place: "left-0 -top-7 sm:left-[1%] sm:top-9 lg:left-[6%]", size: "h-6 w-6 sm:h-8 sm:w-8" },
  { mark: "pulse", place: "left-[3%] top-24 hidden sm:block lg:left-[15%] lg:top-16", size: "h-9 w-9" },
  { mark: "plus", place: "left-[9%] -top-3 hidden sm:block lg:left-[20%] lg:-top-5", size: "h-5 w-5" },
  { mark: "cursor", place: "right-[9%] -top-3 hidden sm:block lg:right-[18%]", size: "h-7 w-7" },
  { mark: "tick", place: "right-[3%] top-24 hidden sm:block lg:right-[13%] lg:top-20", size: "h-6 w-6" },
  { mark: "leaf", place: "right-0 -top-7 sm:right-[1%] sm:top-8 lg:right-[5%]", size: "h-6 w-6 sm:h-7 sm:w-7" },
];

/** A loose handful of marks on both sides of the Projects heading: they roll with the scroll and dodge the pointer. */
export default function ProjectOrnaments() {
  const ref = useRef<HTMLDivElement>(null);
  useScatter(ref);

  return (
    <div
      ref={ref}
      data-project-ornaments
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 h-28 text-accent"
    >
      {field.map(({ mark, place, size }) => (
        <span key={mark} className={`absolute ${place}`}>
          <span data-doodle="" className="block">
            <Doodle mark={mark} className={size} />
          </span>
        </span>
      ))}
    </div>
  );
}
