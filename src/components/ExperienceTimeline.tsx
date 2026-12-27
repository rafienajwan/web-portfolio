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
  const [reachedCount, setReachedCount] = useState(1);

  useEffect(() => {
    const listNode = listRef.current;
    const railNode = railRef.current;
    const fillNode = fillRef.current;
    if (!listNode || !fillNode || !railNode) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      fillNode.style.transform = "scaleY(1)";
      return;
    }

    // Places on the page, so scrolling needs no layout reads.
    let top = 0;
    let height = 1;
    let entries: number[] = [];

    return addPart(listNode, {
      measure: ({ scroll }) => {
        const box = listNode.getBoundingClientRect();
        top = box.top + scroll;
        height = Math.max(1, box.height);
        entries = Array.from(
          listNode.querySelectorAll("[data-experience-entry]"),
          (item) => item.getBoundingClientRect().top + scroll,
        );
      },
      draw: ({ scroll, height: windowHeight }) => {
        const trigger = scroll + windowHeight * 0.68;
        const ratio = Math.min(1, Math.max(0, (trigger - top) / height));
        fillNode.style.transform = `scaleY(${ratio.toFixed(4)})`;
        setReachedCount(entries.filter((entry) => entry <= trigger).length);
      },
    }).remove;
  }, []);

  return (
    <div className="relative mt-8 pl-6 sm:pl-8">
      {/* The rail (center x = 6px) fills with the scroll. Its light is at the top, with the latest role, and fades downwards. */}
      <div
        ref={railRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-[5px] top-6 w-[2px] rounded-full bg-line"
      >
        <div
          ref={fillRef}
          data-timeline-progress
          className="h-full w-full origin-top rounded-full bg-gradient-to-b from-accent via-accent/55 to-accent/15"
          style={{ transform: "scaleY(0)" }}
        />
        <span
          className="absolute left-1/2 top-0 h-24 w-3 -translate-x-1/2 rounded-full bg-gradient-to-b from-accent/70 to-transparent blur-[5px]"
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
