"use client";

import type { Experience } from "@/data/experience";
import { useLocale } from "@/lib/locale";
import Reveal from "./Reveal";

interface ExperienceCardProps {
  exp: Experience;
  index?: number;
  reached?: boolean;
}

export default function ExperienceCard({
  exp,
  index = 0,
  reached = false,
}: ExperienceCardProps) {
  const locale = useLocale();
  const localized = exp.i18n[locale];

  return (
    <li
      data-experience-entry={exp.id}
      className="group relative border-b border-line py-6 first:border-t"
    >
      {/* Scroll-illuminated milestone dot dead-centered on rail (x = 6px) with single-shot ripple */}
      <span
        aria-hidden="true"
        className={`absolute -left-6 top-[38px] h-3 w-3 rounded-full border-2 border-accent transition-[transform,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-125 sm:-left-8 ${
          reached
            ? "scale-105 bg-accent shadow-[0_0_0_4px_var(--accent-soft)]"
            : "bg-[var(--bg-canvas)]"
        }`}
      >
        {reached && (
          <span
            data-milestone-ripple="active"
            className="pointer-events-none absolute -inset-1 rounded-full border border-accent"
          />
        )}
      </span>

      <Reveal direction="left" delayMs={Math.min(index * 55, 220)}>
        <article className="grid gap-3 rounded-2xl px-3 py-2 -mx-3 transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-[var(--accent-soft)]/35 lg:grid-cols-[minmax(0,0.34fr)_minmax(0,0.66fr)] lg:gap-10">
          <div className="min-w-0">
            <h3 className="font-display text-[17px] font-bold tracking-[-0.015em] text-foreground sm:text-[18px]">
              {localized.company}
            </h3>
            <p className="mt-1 text-[13px] text-foreground-muted sm:text-sm">
              {localized.period}
            </p>
          </div>

          <div className="min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="text-[15px] font-semibold text-accent sm:text-base">
                {localized.role}
              </p>
              <p className="text-[13px] font-medium text-foreground-muted sm:text-sm">
                {exp.tags.join(" · ")}
              </p>
            </div>

            <p className="max-w-[65ch] text-[15px] leading-relaxed text-foreground sm:text-base">
              {localized.description}
            </p>

            {localized.bullets.length > 0 && (
              <ul className="space-y-2 pt-1 text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                {localized.bullets.map((bullet) => (
                  <li key={bullet} className="max-w-[65ch]">
                    · {bullet}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </article>
      </Reveal>
    </li>
  );
}
