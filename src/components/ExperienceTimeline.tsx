"use client";

import { useEffect, useRef, useState } from "react";
import type { Experience } from "@/data/experience";
import { addPart, follow } from "@/lib/frames";
import ExperienceCard from "./ExperienceCard";

interface ExperienceTimelineProps {
  experiences: Experience[];
}

/** From the top of an entry to the middle of its dot, see ExperienceCard.tsx. */
const DOT_MIDDLE = 44;
/** Where in the window the light is at the first and at the last dot, as shares of its height. */
const STARTS_AT = 0.36;
const ENDS_AT = 0.78;
const LAG_MS = 90;

export default function ExperienceTimeline({ experiences }: ExperienceTimelineProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const cometRef = useRef<HTMLSpanElement>(null);
  /** The first entry the light has not left behind yet. */
  const [firstLit, setFirstLit] = useState(0);

  useEffect(() => {
    const listNode = listRef.current;
    const railNode = railRef.current;
    const fillNode = fillRef.current;
    const cometNode = cometRef.current;
    if (!listNode || !fillNode || !railNode) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      fillNode.style.transform = "scaleY(1)";
      if (cometNode) cometNode.style.display = "none";
      return;
    }

    // Places on the page, so scrolling needs no layout reads.
    let railTop = 0;
    let railHeight = 1;
    let dots: number[] = [];
    let at = -1;

    return addPart(listNode, {
      measure: ({ scroll }) => {
        railTop = railNode.getBoundingClientRect().top + scroll;
        railHeight = Math.max(1, railNode.offsetHeight);
        dots = Array.from(
          listNode.querySelectorAll("[data-experience-entry]"),
          (item) => item.getBoundingClientRect().top + scroll + DOT_MIDDLE,
        );
      },
      draw: ({ scroll, height, elapsed }) => {
        // From the latest role down to the first one. The light also sinks in the window, from STARTS_AT to ENDS_AT, so it
        // is seen to run downwards and not to stand still while the page moves up.
        const [first, last] = [dots[0] ?? 0, dots[dots.length - 1] ?? 1];
        const [from, to] = [first - height * STARTS_AT, last - height * ENDS_AT];
        const way = Math.min(1, Math.max(0, (scroll - from) / Math.max(1, to - from)));
        const target = first + (last - first) * way;
        at = at < 0 || Math.abs(at - target) < 0.5 ? target : follow(at, target, elapsed, LAG_MS);
        const down = at - railTop;
        const below = Math.max(0, railHeight - down);
        fillNode.style.transform = `scaleY(${Math.min(1, below / railHeight).toFixed(4)})`;
        if (cometNode) {
          cometNode.style.transform = `translate3d(-50%, ${down.toFixed(1)}px, 0)`;
          // No glow beyond the end of the rail.
          if (below < 110) cometNode.style.setProperty("--below", `${below.toFixed(0)}px`);
          else cometNode.style.removeProperty("--below");
        }
        setFirstLit(dots.filter((dot) => dot < at - 1).length);
        return at !== target;
      },
    }).remove;
  }, []);

  return (
    <div className="relative mt-8 pl-6 sm:pl-8">
      {/* The rail (center x = 6px). It is filled from the first role at the bottom up to the light, and the light goes back in
          time with the scroll: from the latest role down to the first, leaving the rail above it empty. */}
      <div
        ref={railRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-[5px] top-6 w-[2px] rounded-full bg-line"
      >
        <div
          ref={fillRef}
          data-timeline-progress
          className="h-full w-full origin-bottom rounded-full bg-accent"
          style={{ transform: "scaleY(1)" }}
        />
        <span
          ref={cometRef}
          className="absolute left-1/2 top-0"
          style={{ transform: "translate3d(-50%, 20px, 0)" }}
        >
          {/* The glow lies on the filled part, below the light. */}
          <span className="absolute left-1/2 top-0 h-24 max-h-[var(--below,6rem)] w-[6px] -translate-x-1/2 rounded-full bg-gradient-to-b from-accent to-transparent opacity-80 blur-[2px]" />
          <span className="absolute left-1/2 top-0 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_14px_4px_var(--accent-text)]" />
        </span>
      </div>

      <ol ref={listRef} data-experience-timeline>
        {experiences.map((exp, index) => (
          <ExperienceCard
            key={exp.id}
            exp={exp}
            index={index}
            reached={index >= firstLit}
          />
        ))}
      </ol>
    </div>
  );
}
