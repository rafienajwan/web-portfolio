"use client";

import ExperienceTimeline from "./ExperienceTimeline";
import GlassSpotlight from "./GlassSpotlight";
import Reveal from "./Reveal";
import SectionMascot from "./SectionMascot";
import { achievements } from "@/data/achievements";
import { experiences } from "@/data/experience";
import { uiCopy } from "@/data/translations";
import { useLocale } from "@/lib/locale";

const credentialIds = [
  "google-cloud-badges",
  "idcamp-backend",
  "idcamp-data",
] as const;

const credentials = credentialIds.map((id) => {
  const achievement = achievements.find((item) => item.id === id);

  if (!achievement) {
    throw new Error(`Missing featured achievement data for "${id}".`);
  }

  return achievement;
});

export default function ExperienceAndAchievements() {
  const locale = useLocale();
  const copy = uiCopy[locale].experience;

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative w-full py-10 sm:py-14"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        <Reveal>
          <div data-mascot-host="" className="relative">
            <SectionMascot variant="booking" className="right-5 sm:right-9" />
            <GlassSpotlight className="surface-panel rounded-3xl p-6 sm:p-11">
            <div className="relative z-10 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
              <h2
                id="experience-heading"
                className="font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-foreground sm:text-[38px]"
              >
                {copy.heading}
              </h2>
              <p className="max-w-[46ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                {copy.subtitle}
              </p>
            </div>

            <div className="relative z-10">
              <ExperienceTimeline experiences={experiences} />
            </div>

            <div className="relative z-10 mt-8">
              <ul className="divide-y divide-line">
                {credentials.map((item) => {
                  const localized = item.i18n[locale];
                  return (
                    <li
                      key={item.id}
                      data-credential={item.id}
                      className="group relative flex flex-col justify-between gap-2 overflow-hidden rounded-xl px-3 py-4 -mx-3 transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:translate-x-1 hover:bg-[var(--accent-soft)]/35 sm:flex-row sm:items-center sm:gap-6"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3 left-0 top-3 w-[2px] origin-center scale-y-0 rounded-full bg-accent transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-y-100"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-[16px] font-bold tracking-[-0.01em] text-foreground sm:text-[17px]">
                          {localized.title}
                        </h3>
                        <p className="mt-0.5 text-[13px] text-foreground-muted sm:text-sm">
                          {localized.description}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-4 text-[13px] sm:text-sm">
                        <span className="text-foreground-muted">{localized.period}</span>
                        {item.href && (
                          <a
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-11 items-center font-semibold text-accent underline decoration-line-strong underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                          >
                            {copy.publicProfile}
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </GlassSpotlight>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
