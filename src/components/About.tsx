"use client";

import GlassSpotlight from "./GlassSpotlight";
import { FourPointStar } from "./ProjectOrnaments";
import Reveal from "./Reveal";
import { uiCopy } from "@/data/translations";
import { getWorkAreaTitle, workAreas } from "@/data/workAreas";
import { useLocale } from "@/lib/locale";

const ribbonItems = workAreas.flatMap((area) => area.tags);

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
          <GlassSpotlight className="surface-panel rounded-3xl p-6 sm:p-10">
            <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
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

            {/* Kinetic infinite capability ribbon with starlight separators */}
            <div
              aria-hidden="true"
              className="marquee-mask relative z-10 mt-7 overflow-hidden border-t border-line pt-5"
            >
              <div className="marquee-track text-[13px] font-medium text-foreground-muted sm:text-sm">
                {[0, 1].map((dup) => (
                  <div key={dup} className="flex shrink-0 items-center gap-7">
                    {ribbonItems.map((item) => (
                      <span
                        key={`${dup}-${item}`}
                        className="inline-flex items-center gap-7"
                      >
                        <span className="transition-colors duration-150 hover:text-foreground">
                          {item}
                        </span>
                        <FourPointStar className="h-2.5 w-2.5 text-accent/65" filled />
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </GlassSpotlight>
        </Reveal>
      </div>
    </section>
  );
}
