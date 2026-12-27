"use client";

import { ArrowDownRight } from "lucide-react";
import DeskObject from "./DeskObject";
import LuxuryLaptop3D from "./LuxuryLaptop3D";
import Magnetic from "./Magnetic";
import ProfilePortrait from "./ProfilePortrait";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "@/data/links";
import { uiCopy } from "@/data/translations";
import { useLocale } from "@/lib/locale";

export default function Hero() {
  const locale = useLocale();
  const copy = uiCopy[locale].hero;

  const profileLinks = [
    { href: GITHUB_URL, label: copy.links.github },
    { href: LINKEDIN_URL, label: copy.links.linkedin },
    { href: CV_URL, label: copy.links.cv },
  ];

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative flex w-full items-center pt-24 pb-16 sm:min-h-[700px] sm:pt-28 sm:pb-24"
    >
      <DeskObject name="cable" side="right" down={0.18} width={190} />
      <DeskObject name="mouse" side="left" down={0.86} width={150} />
      <DeskObject name="mouse" left="max(87.5%, calc(100% - 52px))" down={0.42} width={92} tilt={-8} />
      <DeskObject name="drive" left="max(87.5%, calc(100% - 52px))" down={0.6} width={104} tilt={-10} />
      <div className="mx-auto grid w-full max-w-[1180px] grid-cols-[minmax(0,1fr)] px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center xl:px-0">
        <div data-hero-words="" className="min-w-0 lg:pr-8">
          <div className="flex items-center gap-3 sm:gap-4">
            <ProfilePortrait />
            <div data-hero-enter="1" className="min-w-0">
              <p className="font-display text-[17px] font-bold leading-snug tracking-[-0.015em] text-foreground sm:text-[19px]">
                Rafie Najwan Anjasmara
              </p>
              {/* Each part stays whole; a separator that would start a line is clipped away. */}
              <p className="mt-1 overflow-hidden text-[13px] leading-snug text-foreground-muted sm:text-sm">
                <span className="-ml-4 flex flex-wrap">
                  {copy.roleLine.split(" · ").map((part) => (
                    <span
                      key={part}
                      className="relative whitespace-nowrap pl-4 before:absolute before:left-1.5 before:content-['·']"
                    >
                      {part}
                    </span>
                  ))}
                </span>
              </p>
            </div>
          </div>

          <h1
            id="hero-title"
            data-hero-title
            data-hero-enter="1"
            className="mt-4 max-w-[9em] font-display text-[clamp(34px,9.8vw,38px)] font-bold leading-[0.98] tracking-[-0.03em] text-foreground sm:text-[52px] lg:text-[clamp(44px,calc(4.6875vw_-_4px),56px)]"
          >
            {copy.headline}
          </h1>

          <p
            data-hero-enter="2"
            className="mt-5 max-w-[44ch] text-[15px] font-medium leading-relaxed text-foreground-secondary sm:text-base"
          >
            {copy.intro}
          </p>

          <div
            data-hero-enter="2"
            className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-1"
          >
            <Magnetic className="w-fit shrink-0">
              <a
                href="#projects"
                className="cta-sheen group inline-flex min-h-12 w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-cta px-7 text-[15px] font-semibold text-cta-ink shadow-[0_14px_30px_-12px_rgba(88,101,242,0.55)] transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-[var(--cta-solid-hover)] active:translate-y-0 sm:text-base"
              >
                <span>{copy.cta}</span>
                <ArrowDownRight
                  className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </Magnetic>
            <ul className="flex flex-wrap items-center gap-x-5">
              {profileLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center text-[15px] font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-[5px] transition-colors duration-150 hover:text-accent active:opacity-70"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* The lid swings about 0.2x its width to the left as it folds, so this column stays clear of the text. */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-6 sm:mx-auto sm:mt-14 sm:w-full sm:max-w-[600px] lg:mr-3 lg:mt-0 lg:w-[clamp(520px,calc(31.25vw_+_200px),600px)] lg:opacity-90"
        >
          <LuxuryLaptop3D />
        </div>
      </div>
    </section>
  );
}
