"use client";

import { useEffect, useRef, useState } from "react";
import type { Experience } from "@/data/experience";
import ExperienceCard from "./ExperienceCard";

interface ExperienceTimelineProps {
  experiences: Experience[];
}

export default function ExperienceTimeline({ experiences }: ExperienceTimelineProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const [reachedCount, setReachedCount] = useState(1);

  useEffect(() => {
    const listNode = listRef.current;
    const fillNode = fillRef.current;
    if (!listNode || !fillNode) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      fillNode.style.transform = "scaleY(1)";
      return;
    }

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const rect = listNode.getBoundingClientRect();
      const viewportTrigger = window.innerHeight * 0.68;
      const traveled = viewportTrigger - rect.top;
      const ratio = Math.min(1, Math.max(0, traveled / Math.max(1, rect.height)));
      fillNode.style.transform = `scaleY(${ratio.toFixed(4)})`;

      const items = listNode.querySelectorAll<HTMLLIElement>("[data-experience-entry]");
      let activeReached = 0;
      items.forEach((item, idx) => {
        if (item.getBoundingClientRect().top <= viewportTrigger) {
          activeReached = idx + 1;
        }
      });
      setReachedCount((prev) => (prev === activeReached ? prev : activeReached));
    };

    const handleScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <div className="relative mt-8 pl-6 sm:pl-8">
      {/* Scroll-driven vertical timeline rail (center x = 6px) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-[5px] top-6 w-[2px] rounded-full bg-line"
      >
        <div
          ref={fillRef}
          data-timeline-progress
          className="h-full w-full origin-top rounded-full bg-accent"
          style={{ transform: "scaleY(0)" }}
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
