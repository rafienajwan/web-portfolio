"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Project, ProjectCategory } from "@/data/projects";
import ProjectPreview from "./ProjectPreview";

type FilterOption = "All" | ProjectCategory;

const FILTER_OPTIONS: FilterOption[] = [
  "All",
  "Fullstack",
  "Infrastructure",
  "APIs & Cloud",
];

function tabIdFor(option: FilterOption) {
  return `project-tab-${option.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

function shortName(project: Project) {
  return project.name.split(/\s(?:-|--)\s/)[0];
}

interface ProjectShowcaseProps {
  projects: Project[];
}

export default function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  const [filter, setFilter] = useState<FilterOption>("All");
  const [active, setActive] = useState(0);
  const [desktopTrack, setDesktopTrack] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktopTrack(mq.matches);
    const frameId = window.requestAnimationFrame(update);
    mq.addEventListener("change", update);
    return () => {
      window.cancelAnimationFrame(frameId);
      mq.removeEventListener("change", update);
    };
  }, []);

  const filtered =
    filter === "All"
      ? projects
      : projects.filter((item) => item.category === filter);

  const safeIndex = filtered.length > 0 ? Math.min(active, filtered.length - 1) : 0;
  const activeProject = filtered[safeIndex];
  const isSingle = filtered.length <= 1;
  const slidePercent = desktopTrack ? (isSingle ? 100 : 72) : 100;
  const maxOffset = Math.max(0, filtered.length * slidePercent - 100);
  const translatePercent = Math.min(safeIndex * slidePercent, maxOffset);
  const progressWidth =
    filtered.length > 0 ? Math.round(((safeIndex + 1) / filtered.length) * 100) : 0;

  const handleSelectFilter = (nextFilter: FilterOption) => {
    setFilter(nextFilter);
    setActive(0);
  };

  const handlePrev = () => {
    setActive((curr) => Math.max(0, curr - 1));
  };

  const handleNext = () => {
    setActive((curr) => Math.min(filtered.length - 1, curr + 1));
  };

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    event.stopPropagation();
    const currIdx = FILTER_OPTIONS.indexOf(filter);
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const nextIdx = (currIdx + delta + FILTER_OPTIONS.length) % FILTER_OPTIONS.length;
    const nextOption = FILTER_OPTIONS[nextIdx];
    handleSelectFilter(nextOption);
    document.getElementById(tabIdFor(nextOption))?.focus();
  };

  const handleShowcaseKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement | null)?.closest('[role="tablist"]')) {
      return;
    }
    if (event.key === "ArrowLeft") {
      handlePrev();
    } else if (event.key === "ArrowRight") {
      handleNext();
    }
  };

  return (
    <div data-project-showcase onKeyDown={handleShowcaseKeyDown}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2
          id="projects-heading"
          className="font-display text-[28px] font-bold leading-tight tracking-[-0.015em] text-foreground sm:text-4xl"
        >
          Selected projects
        </h2>

        <div
          role="tablist"
          aria-label="Filter projects by category"
          onKeyDown={handleTabKeyDown}
          className="liquid-glass-control inline-flex w-fit flex-wrap items-center gap-0.5 rounded-xl p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const isSelected = filter === option;
            return (
              <button
                key={option}
                id={tabIdFor(option)}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls="gallery-tabpanel"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => handleSelectFilter(option)}
                className={`min-h-8 rounded-lg px-3.5 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 sm:text-sm ${
                  isSelected
                    ? "bg-[var(--glass-elevated)] font-semibold text-foreground shadow-xs"
                    : "text-foreground-muted hover:text-foreground"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div
        id="gallery-tabpanel"
        role="tabpanel"
        aria-labelledby={tabIdFor(filter)}
      >
        {filtered.length === 0 ? (
          <div
            data-empty-filter-state
            className="liquid-glass mt-7 flex flex-col items-center justify-center gap-3 rounded-3xl p-8 text-center"
          >
            <p className="text-base font-semibold text-foreground">
              No matching projects for the selected filter
            </p>
            <p className="text-sm text-foreground-muted">
              Reset the category filter to view all projects in the gallery.
            </p>
            <button
              type="button"
              onClick={() => handleSelectFilter("All")}
              className="mt-1 inline-flex min-h-10 items-center justify-center rounded-xl bg-cta px-5 text-sm font-semibold text-cta-ink transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:bg-[var(--cta-solid-hover)]"
            >
              Show all projects
            </button>
          </div>
        ) : (
          <>
            <div className="mt-7 overflow-hidden">
              <div
                data-gallery-track
                className="flex w-full transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: `translate3d(-${translatePercent}%, 0, 0)`,
                }}
              >
                {filtered.map((project, index) => {
                  const isActive = index === safeIndex;
                  const isLast = index === filtered.length - 1;
                  const name = shortName(project);

                  return (
                    <div
                      key={project.id}
                      className={`w-full shrink-0 ${
                        isSingle ? "lg:w-full" : isLast ? "lg:w-[72%]" : "lg:w-[72%] lg:pr-6"
                      }`}
                    >
                      <article
                        data-project-card={project.id}
                        data-active={isActive}
                        onClick={() => {
                          if (!isActive) setActive(index);
                        }}
                        className={`liquid-glass flex h-full flex-col justify-between gap-5 rounded-[22px] p-5 transition-[opacity,border-color,transform] duration-300 sm:p-8 ${
                          isActive
                            ? "opacity-100"
                            : "cursor-pointer opacity-60 hover:opacity-85"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-[13px] font-semibold text-accent sm:text-sm">
                              {project.kind}
                            </span>
                            <span className="text-[13px] font-medium text-foreground-muted sm:text-sm">
                              {project.category}
                            </span>
                          </div>

                          <h3 className="text-[15px] font-semibold text-foreground sm:text-base">
                            {name}
                          </h3>

                          <p className="max-w-[65ch] text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                            {project.scope}
                          </p>
                        </div>

                        <ProjectPreview projectId={project.id} kind={project.kind} />

                        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                          <p className="text-[13px] font-medium text-foreground-secondary sm:text-sm">
                            {project.tech.join(" · ")}
                          </p>

                          <a
                            href={project.repo}
                            target="_blank"
                            rel="noopener noreferrer"
                            id={`project-repo-${project.id}`}
                            tabIndex={isActive ? undefined : -1}
                            onClick={(event) => event.stopPropagation()}
                            className="w-fit shrink-0 text-[13px] font-semibold text-accent underline decoration-line-strong underline-offset-4 transition-colors duration-150 hover:opacity-80 sm:text-sm"
                          >
                            View repository for {name}
                          </a>
                        </div>
                      </article>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p
                  data-gallery-counter
                  className="text-[13px] font-medium text-foreground-secondary sm:text-sm"
                >
                  {String(safeIndex + 1).padStart(2, "0")} /{" "}
                  {String(filtered.length).padStart(2, "0")} ·{" "}
                  {activeProject ? shortName(activeProject) : ""}
                </p>
                <div className="mt-2 h-1 w-44 overflow-hidden rounded-full bg-line sm:w-56">
                  <div
                    className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out"
                    style={{ width: `${progressWidth}%` }}
                  />
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <button
                  type="button"
                  data-gallery-prev
                  onClick={handlePrev}
                  disabled={safeIndex === 0}
                  aria-label="Previous project"
                  className="liquid-glass-control flex h-11 w-11 items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-gallery-next
                  onClick={handleNext}
                  disabled={safeIndex >= filtered.length - 1}
                  aria-label="Next project"
                  className="liquid-glass-control flex h-11 w-11 items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
