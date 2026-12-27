"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Reveal from "./Reveal";
import SectionMascot from "./SectionMascot";
import { projects, type Project } from "@/data/projects";
import { uiCopy } from "@/data/translations";
import { useLocale } from "@/lib/locale";

type Size = "lead" | "large" | "small";

/** The first project leads. The others come in pairs, one larger than the other, and one left over leads again. */
function sizeOf(index: number, count: number): Size {
  if (index === 0 || (index === count - 1 && index % 2 === 1)) return "lead";
  return index % 4 < 2 ? "large" : "small";
}

/** How wide the browser shows each picture, so that it loads no more than it needs. */
const pictureSizes: Record<Size, string> = {
  lead: "(max-width: 1023px) 95vw, 760px",
  large: "(max-width: 639px) 95vw, (max-width: 1023px) 48vw, 670px",
  small: "(max-width: 639px) 95vw, (max-width: 1023px) 48vw, 470px",
};

function Entry({ project, size }: { project: Project; size: Size }) {
  const locale = useLocale();
  const copy = uiCopy[locale].projects;
  const [picture] = project.media;

  return (
    <li data-project-entry={project.id} data-size={size}>
      <Reveal className="relative">
        <div data-mascot-host="">
          {project.sticker && <SectionMascot variant={project.sticker} className="right-4 sm:right-6" />}
          <div
            data-capture-frame=""
            className="border border-[#444A68] bg-gradient-to-br from-[#2F354F] via-[#1C2032] to-[#111422] shadow-[var(--shadow-glass)]"
          >
            <Image
              src={picture.src}
              alt={picture.alt[locale]}
              width={picture.width}
              height={picture.height}
              sizes={pictureSizes[size]}
              priority={size === "lead" && project === projects[0]}
              data-capture=""
              className="block h-auto w-full"
            />
          </div>
        </div>
        <p data-entry-caption="" className="text-[13px] leading-5 text-foreground-muted">
          {project.caption?.[locale]}
        </p>
      </Reveal>

      <div data-entry-text="">
        <h2 className="font-display font-bold leading-[1.05] tracking-[-0.025em] text-foreground">{project.name}</h2>
        <p className="mt-1.5 text-[15px] font-semibold text-foreground-secondary sm:text-base">
          {project.type[locale]}
          {project.team && <span data-team=""> · {project.team[locale]}</span>}
        </p>
        <p className="mt-0.5 text-[13px] text-foreground-muted sm:text-sm">{project.period[locale]}</p>
        <p className="mt-3 max-w-[60ch] text-[15px] leading-relaxed text-foreground sm:text-base">{project.about[locale]}</p>
        <p className="mt-2.5 text-[13px] leading-relaxed text-foreground-muted sm:text-sm">{project.tech.join(", ")}</p>
        <a
          href={project.repo}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-flex min-h-11 items-center text-[15px] font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-[5px] transition-colors duration-150 hover:text-accent active:opacity-70"
        >
          {copy.repoLink}
          <span className="sr-only">: {project.name}</span>
        </a>
      </div>
    </li>
  );
}

export default function AllProjects() {
  const locale = useLocale();
  const copy = uiCopy[locale].allProjects;

  return (
    <section id="projects" aria-labelledby="all-projects-heading" className="relative w-full pt-24 pb-10 sm:pt-28 sm:pb-14">
      <div className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 xl:px-0">
        <Link
          href="/#hero"
          data-back-home=""
          className="group inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold text-accent transition-opacity duration-150 hover:opacity-80"
        >
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span className="underline decoration-line-strong underline-offset-4">{copy.back}</span>
        </Link>
        <h1
          id="all-projects-heading"
          className="mt-3 font-display text-[clamp(34px,9.8vw,38px)] font-bold leading-[0.98] tracking-[-0.03em] text-foreground sm:text-[52px] lg:text-[56px]"
        >
          {copy.heading}
        </h1>
        <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">{copy.subtitle}</p>

        <ol data-project-entries="">
          {projects.map((project, index) => (
            <Entry key={project.id} project={project} size={sizeOf(index, projects.length)} />
          ))}
        </ol>
      </div>
    </section>
  );
}
