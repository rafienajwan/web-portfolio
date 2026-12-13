import ProfilePortrait from "./ProfilePortrait";
import ProjectPreview from "./ProjectPreview";
import { CV_URL, GITHUB_URL, LINKEDIN_URL } from "@/data/links";

export default function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative w-full pt-28 pb-12 sm:pt-36 sm:pb-16"
    >
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        <h1
          id="hero-title"
          data-hero-title
          data-hero-enter="1"
          className="max-w-[1060px] font-display text-[44px] font-bold leading-[0.96] tracking-[-0.025em] text-foreground sm:text-[64px] lg:text-[80px]"
        >
          Software engineer building fullstack apps, APIs, and cloud systems.
        </h1>

        <div
          data-hero-enter="2"
          className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="max-w-[62ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
            Rafie Najwan Anjasmara (Anjas), Informatics graduate in Surabaya shipping web apps,
            APIs, and cloud systems with React, NestJS, Laravel, and Go.
          </p>

          <a
            href="#projects"
            className="inline-flex min-h-12 w-fit shrink-0 items-center justify-center rounded-xl bg-cta px-6 text-[15px] font-semibold text-cta-ink transition-[transform,background-color] duration-150 ease-out hover:-translate-y-0.5 hover:bg-[var(--cta-solid-hover)] active:translate-y-0 sm:text-base"
          >
            See selected work
          </a>
        </div>

        <div
          data-hero-enter="3"
          className="liquid-glass mt-10 grid items-center gap-6 rounded-[22px] p-5 sm:mt-12 sm:p-7 lg:grid-cols-[minmax(0,0.88fr)_1px_minmax(0,1.12fr)] lg:gap-8"
        >
          <div className="flex items-center gap-4 sm:gap-6">
            <ProfilePortrait />

            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-foreground sm:text-base">
                Rafie Najwan Anjasmara
              </p>
              <p className="mt-1 text-[13px] leading-snug text-foreground-muted sm:text-sm">
                Software Engineer · Fullstack Developer · Surabaya, Indonesia
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-medium text-accent sm:text-sm">
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-opacity duration-150 hover:opacity-75"
                >
                  GitHub
                </a>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-opacity duration-150 hover:opacity-75"
                >
                  LinkedIn
                </a>
                <a
                  href={CV_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-opacity duration-150 hover:opacity-75"
                >
                  Open CV
                </a>
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="hidden h-36 w-px bg-line lg:block"
          />

          <div className="min-w-0 border-t border-line pt-5 lg:border-t-0 lg:pt-0">
            <ProjectPreview projectId="medic" kind="Marketplace system" />
          </div>
        </div>
      </div>
    </section>
  );
}
