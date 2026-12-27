"use client";

import DeskObject from "./DeskObject";
import ExperienceTimeline from "./ExperienceTimeline";
import GlassSpotlight from "./GlassSpotlight";
import Reveal from "./Reveal";
import SectionMascot from "./SectionMascot";
import { experiences } from "@/data/experience";
import { uiCopy } from "@/data/translations";
import { useLocale } from "@/lib/locale";

export default function WorkExperience() {
  const locale = useLocale();
  const copy = uiCopy[locale].experience;

  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="relative w-full py-10 sm:py-14"
    >
      <DeskObject name="hub" side="right" down={0.28} width={280} />
      <DeskObject name="backpack" side="left" down={0.58} width={330} fit={1.45} />
      <DeskObject name="keyboard" side="right" down={0.9} width={270} fit={1.6} tilt={-52} />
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
          </GlassSpotlight>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
