"use client";

import { ArrowDownRight } from "lucide-react";
import GlassSpotlight from "./GlassSpotlight";
import Magnetic from "./Magnetic";
import ProfilePortrait from "./ProfilePortrait";
import { FourPointStar } from "./ProjectOrnaments";
import ProjectPreview from "./ProjectPreview";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "@/data/links";
import { uiCopy } from "@/data/translations";
import { useLocale } from "@/lib/locale";

export default function Hero() {
  const locale = useLocale();
  const copy = uiCopy[locale].hero;

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative w-full pt-28 pb-12 sm:pt-36 sm:pb-16"
    >
      <div className="relative mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        {/* Subtle shimmering starlight accent in hero negative space */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-0 hidden sm:block xl:right-0"
        >
          <span data-star-ornament="a" className="block text-accent/90">
            <FourPointStar className="h-8 w-8 lg:h-10 lg:w-10" filled glint glitter />
          </span>
          <span data-star-ornament="c" className="ml-8 mt-2 block text-accent/70">
            <FourPointStar className="h-4 w-4 lg:h-5 lg:w-5" glint />
          </span>
        </div>

        <h1
          id="hero-title"
          data-hero-title
          data-hero-enter="1"
          className="max-w-[1040px] font-display text-[40px] font-bold leading-[1.02] tracking-[-0.03em] text-foreground sm:text-[60px] lg:text-[74px]"
        >
          {copy.headline}
        </h1>

        <div
          data-hero-enter="2"
          className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="max-w-[60ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
            {copy.intro}
          </p>

          <Magnetic className="w-fit shrink-0">
            <a
              href="#projects"
              className="cta-sheen group inline-flex min-h-12 w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-cta px-6 text-[15px] font-semibold text-cta-ink shadow-[0_14px_30px_-14px_rgba(14,16,24,0.38)] transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-[var(--cta-solid-hover)] active:translate-y-0 sm:text-base"
            >
              <span>{copy.cta}</span>
              <ArrowDownRight
                className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          </Magnetic>
        </div>

        <GlassSpotlight
          data-hero-enter="3"
          className="liquid-glass mt-10 grid items-center gap-6 rounded-[24px] p-5 sm:mt-12 sm:p-7 lg:grid-cols-[minmax(0,0.88fr)_1px_minmax(0,1.12fr)] lg:gap-8"
        >
          <div className="relative z-10 flex items-center gap-4 sm:gap-6">
            <ProfilePortrait />

            <div className="min-w-0">
              <p className="font-display text-[17px] font-bold tracking-[-0.015em] text-foreground sm:text-[18px]">
                Rafie Najwan Anjasmara
              </p>
              <p className="mt-1 text-[13px] leading-snug text-foreground-muted sm:text-sm">
                {copy.roleLine}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-semibold text-accent sm:text-sm">
                {[
                  { href: GITHUB_URL, label: copy.links.github },
                  { href: LINKEDIN_URL, label: copy.links.linkedin },
                  { href: CV_URL, label: copy.links.cv },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-line-strong underline-offset-4 transition-opacity duration-150 hover:opacity-75"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="hidden h-36 w-px bg-line lg:block"
          />

          <div className="relative z-10 min-w-0 border-t border-line pt-5 lg:border-t-0 lg:pt-0">
            <ProjectPreview projectId="medic" kind={copy.previewKind} compact />
          </div>
        </GlassSpotlight>
      </div>
    </section>
  );
}
