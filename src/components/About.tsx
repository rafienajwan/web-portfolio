"use client";

import { useEffect, useRef } from "react";
import GlassSpotlight from "./GlassSpotlight";
import { Doodle, type Mark } from "./ProjectOrnaments";
import Reveal from "./Reveal";
import SectionMascot from "./SectionMascot";
import { uiCopy } from "@/data/translations";
import { getWorkAreaTitle, workAreas } from "@/data/workAreas";
import { useLocale } from "@/lib/locale";

const ribbonItems = workAreas.flatMap((area) => area.tags);
const ribbonMarks: Mark[] = ["star", "plus", "leaf", "tick", "pulse"];

/** One pass of every tool. It slides as the page scrolls and stays put otherwise. */
function ToolRibbon() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = ref.current;
    if (!track || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const slide = () => {
      frame = 0;
      const box = track.parentElement?.getBoundingClientRect();
      if (!box) return;
      const seen = Math.min(1, Math.max(0, 1 - box.top / window.innerHeight));
      const travel = Math.max(0, track.scrollWidth - box.width);
      track.style.transform = `translate3d(${(-seen * travel).toFixed(1)}px, 0, 0)`;
    };
    const queue = () => {
      if (!frame) frame = window.requestAnimationFrame(slide);
    };

    slide();
    const nearby = new IntersectionObserver(([entry]) => {
      window.removeEventListener("scroll", queue);
      if (entry.isIntersecting) window.addEventListener("scroll", queue, { passive: true });
      queue();
    });
    nearby.observe(track);
    window.addEventListener("resize", queue, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      nearby.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="ribbon-mask relative z-10 mt-7 overflow-hidden border-t border-line pt-5"
    >
      <div
        ref={ref}
        data-tool-ribbon=""
        className="flex w-max items-center gap-5 px-8 text-[13px] font-medium text-foreground-muted sm:text-sm"
      >
        {ribbonItems.map((item, index) => (
          <span key={item} className="inline-flex items-center gap-5">
            {item}
            <Doodle mark={ribbonMarks[index % ribbonMarks.length]} className="h-4 w-4 text-accent" />
          </span>
        ))}
      </div>
    </div>
  );
}

export default function About() {
  const locale = useLocale();
  const copy = uiCopy[locale].about;

  return (
    <section
      id="about"
      aria-labelledby="focus-heading"
      className="relative w-full py-10 sm:py-14"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        <Reveal>
          <div data-mascot-host="" className="relative">
            <SectionMascot variant="laptop" className="right-5 sm:right-9" />
            <GlassSpotlight className="surface-panel rounded-3xl p-6 sm:p-10">
            <div className="relative z-10 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
              <h2
                id="focus-heading"
                className="font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-foreground sm:text-[38px]"
              >
                {copy.heading}
              </h2>
              <p className="max-w-[52ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                {copy.subtitle}
              </p>
            </div>

            <div className="relative z-10 mt-7 grid border-y border-line lg:grid-cols-[1.37fr_1fr]">
              <Reveal
                delayMs={40}
                className="group relative border-b border-line py-6 transition-colors duration-200 hover:bg-[var(--accent-soft)]/28 lg:border-b-0 lg:border-r lg:pr-8"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-accent/70 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                />
                <h3 className="font-display text-[17px] font-bold tracking-[-0.015em] text-foreground sm:text-[18px]">
                  {copy.pillars[0].title}
                </h3>
                <p className="mt-2 max-w-[60ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                  {copy.pillars[0].body}
                </p>
              </Reveal>

              <Reveal
                delayMs={100}
                className="group relative py-6 transition-colors duration-200 hover:bg-[var(--accent-soft)]/28 lg:pl-8"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-accent/70 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                />
                <h3 className="font-display text-[17px] font-bold tracking-[-0.015em] text-foreground sm:text-[18px]">
                  {copy.pillars[1].title}
                </h3>
                <p className="mt-2 max-w-[46ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                  {copy.pillars[1].body}
                </p>
              </Reveal>
            </div>

            <ul
              data-stack-region
              className="relative z-10 mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {workAreas.map((area, index) => (
                <li
                  key={area.id}
                  data-stack-group
                  className="group relative min-w-0 -mx-3 overflow-hidden rounded-2xl p-3 transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-[var(--accent-soft)]/40"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 top-0 h-[2px] origin-left scale-x-0 rounded-full bg-accent transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                  />
                  <Reveal delayMs={60 + index * 55}>
                    <h3 className="text-[13px] font-semibold text-accent sm:text-sm">
                      {getWorkAreaTitle(area, locale)}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-foreground-secondary sm:text-sm">
                      {area.tags.join(", ")}
                    </p>
                  </Reveal>
                </li>
              ))}
            </ul>

            <ToolRibbon />
          </GlassSpotlight>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
