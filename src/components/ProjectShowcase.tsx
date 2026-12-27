"use client";

import { memo, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { GalleryProject, ProjectMedia } from "@/data/projects";
import { projectTranslations, uiCopy } from "@/data/translations";
import { placeOf } from "@/lib/deck";
import { useLocale } from "@/lib/locale";
import { useGallery } from "@/lib/useGallery";
import ProjectOrnaments from "./ProjectOrnaments";
import SectionMascot from "./SectionMascot";

/** Real captures in the same dark metal as the hero laptop. Several captures share one large screen. */
function ProjectCaptures({ media, caption }: { media: ProjectMedia[]; caption?: string }) {
  const locale = useLocale();
  const copy = uiCopy[locale].projects;
  const [shown, setShown] = useState(0);

  return (
    <div data-project-media-stage="">
      <div
        data-capture-frame=""
        className="border border-[#444A68] bg-gradient-to-br from-[#2F354F] via-[#1C2032] to-[#111422]"
      >
        <div data-capture-screen="" className="grid">
          {media.map((item, index) => (
            <Image
              key={item.src}
              src={item.src}
              alt={item.alt[locale]}
              width={item.width}
              height={item.height}
              sizes="(max-width: 639px) 90vw, 560px"
              decoding="sync"
              data-capture=""
              aria-hidden={index !== shown}
              className={`col-start-1 row-start-1 block h-auto w-full transition-opacity duration-200 ${
                index === shown ? "opacity-100" : "opacity-0"
              }`}
            />
          ))}
        </div>
      </div>

      <div data-capture-row="" className="flex flex-wrap items-center gap-2">
        {media.length > 1 &&
          media.map((item, index) => (
            <button
              key={item.src}
              type="button"
              data-capture-thumb=""
              aria-pressed={index === shown}
              aria-label={copy.showCapture(index + 1, media.length)}
              onClick={() => setShown(index)}
              className={`h-11 w-[70px] overflow-hidden lg:h-[52px] lg:w-[83px] rounded-[9px] border-2 transition-[border-color,opacity] duration-150 ${
                index === shown
                  ? "border-accent"
                  : "border-line-strong opacity-70 hover:opacity-100"
              }`}
            >
              <Image
                src={item.src}
                alt=""
                width={166}
                height={104}
                sizes="83px"
                decoding="sync"
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        {caption && (
          <p className="max-w-[13rem] pl-1 text-[13px] leading-snug text-foreground-muted lg:max-w-[9rem]">{caption}</p>
        )}
      </div>
    </div>
  );
}

/** Memoised: moving the gallery must never re-render a card. */
const ProjectCard = memo(function ProjectCard({ project }: { project: GalleryProject }) {
  const locale = useLocale();
  const copy = uiCopy[locale].projects;
  const text = projectTranslations[locale][project.id];

  return (
    <article
      data-gallery-card=""
      data-project-card={project.id}
      data-mascot-host=""
      className="relative rounded-[26px] border border-line bg-[var(--gallery-surface)] shadow-[var(--shadow-glass)]"
    >
      <div data-card-media="">
        <ProjectCaptures media={project.media} caption={project.caption?.[locale]} />
      </div>

      <div data-card-text="">
        <h3 className="font-display text-[24px] font-bold leading-[1.05] tracking-[-0.025em] text-foreground sm:text-[30px] lg:text-[27px] xl:text-[30px]">
          {project.name}
        </h3>
        <p className="mt-0.5 text-[15px] font-semibold text-foreground-secondary lg:mt-1.5">{text.kind}</p>
        <p className="mt-2 text-foreground-secondary lg:mt-3">{text.scope}</p>
        <p className="mt-2 font-semibold text-foreground lg:mt-3">{text.impact}</p>
        <p className="mt-2 text-[13px] leading-[1.42] text-foreground-muted lg:mt-3 lg:leading-normal">{(project.cardTech ?? project.tech).join(", ")}</p>
        <a
          href={project.repo}
          target="_blank"
          rel="noopener noreferrer"
          id={`project-repo-${project.id}`}
          className="inline-flex min-h-11 items-center lg:mt-1 text-[15px] font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-[5px] transition-colors duration-150 hover:text-accent active:opacity-70"
        >
          {copy.repoLink}
          <span className="sr-only">: {project.name}</span>
        </a>
      </div>

      {project.sticker && <SectionMascot variant={project.sticker} stand="floor" />}
    </article>
  );
});

export default function ProjectShowcase({ projects }: { projects: GalleryProject[] }) {
  const locale = useLocale();
  const copy = uiCopy[locale].projects;
  const galleryRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLOListElement>(null);
  const [front, setFront] = useState(0);
  const { paused, turn, goTo, togglePause } = useGallery({ gallery: galleryRef, row: rowRef, onFront: setFront });

  return (
    <>
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        {/* Centred, unlike the other sections: heading, front card and controls share one centre line. */}
        <div className="relative text-center">
          <ProjectOrnaments />
          <h2
            id="projects-heading"
            className="font-display text-[32px] font-bold leading-tight tracking-[-0.025em] text-foreground sm:text-[46px]"
          >
            {copy.heading}
          </h2>
          <p className="mx-auto mt-3 max-w-[52ch] text-[15px] leading-relaxed text-balance text-foreground-muted sm:max-w-[min(52ch,60%)] sm:text-base">
            {copy.subtitle}
          </p>
        </div>
      </div>

      <div
        ref={galleryRef}
        data-gallery=""
        className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0"
        role="group"
        aria-label={copy.galleryLabel}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          turn(event.key === "ArrowRight" ? 1 : -1);
        }}
      >
        <div data-gallery-stage="">
          <ol ref={rowRef} data-gallery-row="">
            {projects.map((project, index) => (
              <li
                key={project.id}
                data-gallery-item=""
                // Where it lies before scripts start. From then on useGallery.ts writes this.
                data-place={placeOf(index, 0, projects.length)}
                onClick={index === front ? undefined : () => goTo(index)}
                onFocus={(event) => {
                  if (index !== front && event.target.matches(":focus-visible")) goTo(index);
                }}
              >
                <ProjectCard project={project} />
              </li>
            ))}
          </ol>

          <div data-gallery-controls="">
            <div className="relative flex items-center gap-2">
              <button
                type="button"
                data-gallery-pause=""
                aria-label={paused ? copy.resume : copy.pause}
                onClick={togglePause}
                className="flex h-11 w-11 items-center justify-center rounded-full text-foreground-muted transition-colors duration-150 hover:text-foreground"
              >
                {paused ? (
                  <Play className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true" />
                ) : (
                  <Pause className="h-[18px] w-[18px]" fill="currentColor" strokeWidth={0.5} aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                aria-label={copy.previous}
                onClick={() => turn(-1)}
                className="liquid-glass-control flex h-11 w-11 items-center justify-center rounded-full text-foreground"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <div data-gallery-dots="" className="flex items-center" style={{ "--dots": projects.length } as CSSProperties}>
                {projects.map((project, index) => (
                  <button
                    key={project.id}
                    type="button"
                    aria-label={copy.showProject(project.name)}
                    aria-current={index === front ? "true" : undefined}
                    onClick={() => goTo(index)}
                    data-gallery-dot=""
                    className="group/dot relative flex h-11 items-center justify-center"
                  >
                    <span className="h-2 w-2 rounded-full bg-foreground-muted/60 transition-colors duration-150 group-hover/dot:bg-foreground" />
                    <span
                      data-gallery-mark=""
                      className="absolute left-1/2 top-[18px] -ml-4.5 h-2 w-9 overflow-hidden rounded-full bg-[var(--gallery-wait)]"
                    >
                      <span data-gallery-fill="" className="block h-full w-full origin-left bg-accent" />
                    </span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-label={copy.next}
                onClick={() => turn(1)}
                className="liquid-glass-control flex h-11 w-11 items-center justify-center rounded-full text-foreground"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <p data-gallery-count="" className="text-[13px] font-semibold text-foreground-muted">
                {front + 1} / {projects.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-center px-5">
        <Link
          href="/projects"
          data-view-all=""
          className="cta-sheen group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-cta px-7 text-[15px] font-semibold text-cta-ink shadow-[0_14px_30px_-12px_rgba(88,101,242,0.55)] transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-[var(--cta-solid-hover)] active:translate-y-0 sm:text-base"
        >
          {copy.viewAll}
          <ArrowRight
            className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>
    </>
  );
}
