"use client";

import { useState } from "react";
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

  const filtered =
    filter === "All"
      ? projects
      : projects.filter((item) => item.category === filter);

  const safeIndex = filtered.length > 0 ? Math.min(active, filtered.length - 1) : 0;
  const maxOffset = Math.max(0, (filtered.length - 1) * 100);
  const translatePercent = Math.min(safeIndex * 100, maxOffset);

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
      <div className="mx-auto max-w-[680px] text-center">
        <h2
          id="projects-heading"
          className="font-display text-[32px] font-bold leading-tight tracking-[-0.02em] text-foreground sm:text-[42px]"
        >
          Selected projects
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-foreground-muted sm:text-base">
          Step through each system to inspect its architecture, stack, and scope before opening
          the repository.
        </p>

        <div
          role="tablist"
          aria-label="Filter projects by category"
          onKeyDown={handleTabKeyDown}
          className="liquid-glass-control mt-6 inline-flex w-fit flex-wrap items-center justify-center gap-0.5 rounded-xl p-1"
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
        className="mt-8"
      >
        {filtered.length === 0 ? (
          <div
            data-empty-filter-state
            className="liquid-glass flex flex-col items-center justify-center gap-3 rounded-3xl p-8 text-center"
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
          <div className="liquid-glass rounded-3xl px-4 py-7 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
            <div className="flex items-center gap-4 lg:gap-6">
              <button
                type="button"
                data-gallery-prev
                onClick={handlePrev}
                disabled={safeIndex === 0}
                aria-label="Previous project"
                className="liquid-glass-control hidden h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35 sm:flex"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <div className="min-w-0 flex-1 overflow-hidden">
                <div
                  data-gallery-track
                  className="flex w-full transition-transform duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    transform: `translate3d(-${translatePercent}%, 0, 0)`,
                  }}
                >
                  {filtered.map((project, index) => {
                    const isActive = index === safeIndex;
                    const name = shortName(project);

                    return (
                      <article
                        key={project.id}
                        data-project-card={project.id}
                        data-active={isActive}
                        aria-hidden={!isActive}
                        className="w-full shrink-0"
                      >
                        <div className="mx-auto max-w-[780px]">
                          <div className="rounded-[20px] border border-line bg-[var(--glass-tint)] p-2 sm:p-3">
                            <div className="flex min-h-[240px] flex-col justify-center rounded-[14px] border border-line bg-[var(--glass-elevated)] p-5 sm:aspect-[16/10] sm:p-10">
                              <ProjectPreview
                                projectId={project.id}
                                kind={`${project.kind} · ${project.category}`}
                              />
                            </div>
                          </div>

                          <div className="mx-auto mt-7 max-w-[60ch] text-center sm:mt-8">
                            <h3 className="font-display text-[24px] font-bold leading-snug tracking-[-0.015em] text-foreground sm:text-[28px]">
                              {name}
                            </h3>
                            <p className="mt-2.5 text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                              {project.scope}
                            </p>
                            <p className="mt-3 text-[13px] font-medium text-foreground-secondary sm:text-sm">
                              {project.tech.join(" · ")}
                            </p>
                            <a
                              href={project.repo}
                              target="_blank"
                              rel="noopener noreferrer"
                              id={`project-repo-${project.id}`}
                              tabIndex={isActive ? undefined : -1}
                              onClick={(event) => event.stopPropagation()}
                              className="mt-4 inline-block text-[13px] font-semibold text-accent underline decoration-line-strong underline-offset-4 transition-opacity duration-150 hover:opacity-80 sm:text-sm"
                            >
                              View repository for {name}
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                data-gallery-next
                onClick={handleNext}
                disabled={safeIndex >= filtered.length - 1}
                aria-label="Next project"
                className="liquid-glass-control hidden h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35 sm:flex"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 flex items-center justify-center gap-5 sm:mt-6">
              <button
                type="button"
                onClick={handlePrev}
                disabled={safeIndex === 0}
                aria-label="Previous project"
                className="liquid-glass-control flex h-10 w-10 items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35 sm:hidden"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <p
                data-gallery-counter
                className="text-sm font-semibold text-accent"
              >
                {safeIndex + 1} / {filtered.length}
              </p>

              <button
                type="button"
                onClick={handleNext}
                disabled={safeIndex >= filtered.length - 1}
                aria-label="Next project"
                className="liquid-glass-control flex h-10 w-10 items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35 sm:hidden"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
