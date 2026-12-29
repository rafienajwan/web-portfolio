"use client";

import Reveal from "./Reveal";
import DeskObject from "./DeskObject";
import SectionMascot from "./SectionMascot";
import { achievements, type AchievementId } from "@/data/achievements";
import { uiCopy } from "@/data/translations";
import { useLocale } from "@/lib/locale";

/** Three columns of their own width. The two IDCamp classes share the last one. */
const places: Record<AchievementId, string> = {
  "google-cloud-badges": "sm:col-span-2 lg:col-span-1 lg:row-span-2 lg:pr-10",
  "bangkit-cloud": "border-t sm:row-span-2 sm:pr-8 lg:border-l lg:border-t-0 lg:px-8",
  "idcamp-backend": "border-t sm:border-l sm:pl-8 lg:border-t-0",
  "idcamp-data": "border-t sm:border-l sm:pl-8",
};

/** An open strip between two lines, lighter than the panels around it. */
export default function Badges() {
  const locale = useLocale();
  const copy = uiCopy[locale].badges;

  return (
    <section id="badges" aria-labelledby="badges-heading" className="relative w-full py-10 sm:py-14">
      <DeskObject name="cable" side="left" down={0.55} width={220} />
      <DeskObject name="cable" left="85%" down={-0.02} width={104} />
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        <Reveal>
          <h2
            id="badges-heading"
            className="font-display text-[28px] font-bold leading-tight tracking-[-0.025em] text-foreground sm:text-[38px]"
          >
            {copy.heading}
          </h2>
          <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
            {copy.subtitle}
          </p>

          {/* On a phone the medal needs a row of its own to walk in: it is 64px tall. */}
          <div data-mascot-host="" className="relative mt-[68px] sm:mt-6">
            <SectionMascot variant="medal" className="right-1 sm:right-9" />
            <ul
              data-badges=""
              className="grid border-y border-line-strong sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.15fr]"
            >
              {achievements.map((item) => {
                const { title, period, description } = item.i18n[locale];
                return (
                  <li key={item.id} data-credential={item.id} className={`min-w-0 border-line-strong py-5 ${places[item.id]}`}>
                    <h3 className="font-display text-[17px] font-bold leading-snug tracking-[-0.015em] text-foreground">
                      {title}
                    </h3>
                    <p className="mt-1 text-[13px] text-foreground-muted sm:text-sm">{period}</p>
                    <p className="mt-1.5 max-w-[52ch] text-[14px] leading-relaxed text-foreground sm:text-[15px]">{description}</p>
                    {item.badges && (
                      <ul lang="en" className="mt-2.5 space-y-1 text-[13px] leading-snug text-foreground-muted sm:text-sm">
                        {item.badges.map((badge) => (
                          <li key={badge}>{badge}</li>
                        ))}
                      </ul>
                    )}
                    {item.href && (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold text-accent underline decoration-line-strong underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                      >
                        {copy.publicProfile}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
