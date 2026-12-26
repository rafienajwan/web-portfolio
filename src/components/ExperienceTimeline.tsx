"use client";

import { useEffect, useRef, useState } from "react";
import type { Experience } from "@/data/experience";
import { addPart } from "@/lib/frames";
import ExperienceCard from "./ExperienceCard";

interface ExperienceTimelineProps {
  experiences: Experience[];
}

export default function ExperienceTimeline({ experiences }: ExperienceTimelineProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const cometRef = useRef<HTMLSpanElement>(null);
  const [reachedCount, setReachedCount] = useState(1);

  useEffect(() => {
    const listNode = listRef.current;
    const railNode = railRef.current;
    const fillNode = fillRef.current;
    const cometNode = cometRef.current;
    if (!listNode || !fillNode || !railNode) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      fillNode.style.transform = "scaleY(1)";
      if (cometNode) cometNode.style.opacity = "0";
      return;
    }

    // Places on the page, so scrolling needs no layout reads.
    let top = 0;
    let height = 1;
    let railHeight = 0;
    let entries: number[] = [];

    return addPart(listNode, {
      measure: ({ scroll }) => {
        const box = listNode.getBoundingClientRect();
        top = box.top + scroll;
        height = Math.max(1, box.height);
        railHeight = railNode.offsetHeight;
        entries = Array.from(
          listNode.querySelectorAll("[data-experience-entry]"),
          (item) => item.getBoundingClientRect().top + scroll,
        );
      },
      draw: ({ scroll, height: windowHeight }) => {
        const trigger = scroll + windowHeight * 0.68;
        const ratio = Math.min(1, Math.max(0, (trigger - top) / height));
        fillNode.style.transform = `scaleY(${ratio.toFixed(4)})`;
        if (cometNode) {
          cometNode.style.transform = `translate3d(-50%, ${(ratio * railHeight).toFixed(1)}px, 0)`;
          cometNode.style.opacity = ratio > 0.02 && ratio < 0.99 ? "1" : "0";
        }
        setReachedCount(entries.filter((entry) => entry <= trigger).length);
      },
    }).remove;
  }, []);

  return (
    <div className="relative mt-8 pl-6 sm:pl-8">
      {/* Scroll-driven vertical timeline rail (center x = 6px) with traveling comet tip */}
      <div
        ref={railRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-[5px] top-6 w-[2px] rounded-full bg-line"
      >
        <div
          ref={fillRef}
          data-timeline-progress
          className="h-full w-full origin-top rounded-full bg-accent"
          style={{ transform: "scaleY(0)" }}
        />
        <span
          ref={cometRef}
          className="absolute left-1/2 top-0 h-2.5 w-2.5 -mt-1 rounded-full bg-accent shadow-[0_0_10px_2px_var(--accent-text)] transition-opacity duration-200"
          style={{ transform: "translate3d(-50%, 0, 0)", opacity: 0.01 }}
        />
      </div>

      <ol ref={listRef} data-experience-timeline>
        {experiences.map((exp, index) => (
          <ExperienceCard
            key={exp.id}
            exp={exp}
            index={index}
            reached={index < reachedCount}
          />
        ))}
      </ol>
    </div>
  );
}
