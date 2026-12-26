"use client";

import { useEffect, useRef, useState } from "react";
import type { Experience } from "@/data/experience";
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

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const rect = listNode.getBoundingClientRect();
      const viewportTrigger = window.innerHeight * 0.68;
      const traveled = viewportTrigger - rect.top;
      const ratio = Math.min(1, Math.max(0, traveled / Math.max(1, rect.height)));
      fillNode.style.transform = `scaleY(${ratio.toFixed(4)})`;

      if (cometNode) {
        const railHeight = railNode.offsetHeight;
        cometNode.style.transform = `translate3d(-50%, ${(ratio * railHeight).toFixed(1)}px, 0)`;
        cometNode.style.opacity = ratio > 0.02 && ratio < 0.99 ? "1" : "0";
      }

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
    // Listens only while the timeline is near the window, so it costs nothing in the project gallery.
    const nearby = new IntersectionObserver(([entry]) => {
      window.removeEventListener("scroll", handleScroll);
      if (entry.isIntersecting) window.addEventListener("scroll", handleScroll, { passive: true });
      handleScroll();
    });
    nearby.observe(listNode);
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      nearby.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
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
