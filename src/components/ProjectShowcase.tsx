"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { Project, ProjectCategory } from "@/data/projects";
import { projectTranslations, uiCopy } from "@/data/translations";
import { useLocale } from "@/lib/locale";
import ProjectOrnaments from "./ProjectOrnaments";
import ProjectPreview from "./ProjectPreview";

type FilterOption = "All" | ProjectCategory;

const FILTER_OPTIONS: FilterOption[] = [
  "All",
  "Fullstack",
  "Infrastructure",
  "APIs & Cloud",
];

const AUTOPLAY_MS = 5200;

function tabIdFor(option: FilterOption) {
  return `project-tab-${option.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

function shortName(project: Project) {
  return project.name.split(/\s(?:-|--)\s/)[0];
}

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 1) return 0;
  let diff = (index - activeIndex) % total;
  if (diff > total / 2) diff -= total;
  if (diff <= -total / 2) diff += total;
  return diff;
}

interface ProjectShowcaseProps {
  projects: Project[];
}

export default function ProjectShowcase({ projects }: ProjectShowcaseProps) {
  const locale = useLocale();
  const copy = uiCopy[locale].projects;

  const [filter, setFilter] = useState<FilterOption>("All");
  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLSpanElement>(null);
  const elapsedRef = useRef(0);
  const touchStartX = useRef<number | null>(null);

  const filtered =
    filter === "All"
      ? projects
      : projects.filter((item) => item.category === filter);

  const total = filtered.length;
  const safeIndex = total > 0 ? ((active % total) + total) % total : 0;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsInView(entry.isIntersecting);
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const rotateTo = useCallback(
    (nextIndex: number) => {
      if (total <= 1) return;
      const normalized = ((nextIndex % total) + total) % total;
      elapsedRef.current = 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(0)";
      }
      setActive(normalized);
    },
    [total],
  );

  const canAutoPlay = total > 1 && !reducedMotion;
  const isPlaying = canAutoPlay && !userPaused && !isHovered && !isFocused && isInView;

  useEffect(() => {
    if (!canAutoPlay) {
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = "scaleX(1)";
      }
      return;
    }

    if (!isPlaying) {
      if (progressBarRef.current) {
        const ratio = Math.min(1, Math.max(0, elapsedRef.current / AUTOPLAY_MS));
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(50, Math.max(0, now - lastTime));
      lastTime = now;
      elapsedRef.current += dt;

      const ratio = Math.min(1, elapsedRef.current / AUTOPLAY_MS);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (elapsedRef.current >= AUTOPLAY_MS) {
        elapsedRef.current = 0;
        rotateTo(safeIndex + 1);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [canAutoPlay, isPlaying, rotateTo, safeIndex]);

  const handleSelectFilter = (nextFilter: FilterOption) => {
    elapsedRef.current = 0;
    setFilter(nextFilter);
    setActive(0);
  };

  const handlePrev = () => {
    rotateTo(safeIndex - 1);
  };

  const handleNext = () => {
    rotateTo(safeIndex + 1);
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

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null || total <= 1) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 38) return;
    if (delta < 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  return (
    <div
      ref={containerRef}
      data-project-showcase
      className="relative"
      onKeyDown={handleShowcaseKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={(event) => {
        if ((event.target as HTMLElement | null)?.matches(":focus-visible")) {
          setIsFocused(true);
        }
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
    >
      <ProjectOrnaments />

      <div className="relative z-10 mx-auto max-w-[680px] text-center">
        <h2
          id="projects-heading"
          className="font-display text-[32px] font-bold leading-tight tracking-[-0.02em] text-foreground sm:text-[42px]"
        >
          {copy.heading}
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-foreground-muted sm:text-base">
          {copy.subtitle}
        </p>

        <div
          role="tablist"
          aria-label={copy.filterLabel}
          onKeyDown={handleTabKeyDown}
          className="mt-6 inline-flex w-fit flex-wrap items-center justify-center gap-0.5 rounded-xl border border-line bg-[var(--glass-tint)] p-1"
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
                className={`min-h-8 rounded-lg px-3.5 text-[13px] font-medium transition-[background-color,color,box-shadow,border-color] duration-150 sm:text-sm ${
                  isSelected
                    ? "border border-line bg-[var(--glass-elevated)] font-semibold text-foreground shadow-xs"
                    : "border border-transparent text-foreground-muted hover:text-foreground"
                }`}
              >
                {copy.filters[option]}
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
        {total === 0 ? (
          <div
            data-empty-filter-state
            className="liquid-glass flex flex-col items-center justify-center gap-3 rounded-3xl p-8 text-center"
          >
            <p className="text-base font-semibold text-foreground">{copy.emptyTitle}</p>
            <p className="text-sm text-foreground-muted">{copy.emptyBody}</p>
            <button
              type="button"
              onClick={() => handleSelectFilter("All")}
              className="mt-1 inline-flex min-h-10 items-center justify-center rounded-xl bg-cta px-5 text-sm font-semibold text-cta-ink transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:bg-[var(--cta-solid-hover)]"
            >
              {copy.showAll}
            </button>
          </div>
        ) : (
          <div className="mx-auto max-w-[1140px]">
            {/* Left Arrow + Horizontal 3D Rotating Carousel Stage + Right Arrow */}
            <div className="relative flex items-center gap-2 sm:gap-4 lg:gap-6">
              <button
                type="button"
                data-gallery-prev
                onClick={handlePrev}
                disabled={total <= 1}
                aria-label={copy.prev}
                className="liquid-glass-control relative z-40 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35 sm:flex"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <div
                data-gallery-track
                data-carousel-stage
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative min-w-0 flex-1 overflow-x-clip py-4 sm:px-6 lg:px-12"
              >
                <div className="mx-auto grid max-w-[840px] grid-cols-1">
                  {filtered.map((project, index) => {
                    const offset = getCircularOffset(index, safeIndex, total);
                    const isActive = offset === 0;
                    const isLeft = offset === -1;
                    const isRight = offset === 1;
                    const isFlank = isLeft || isRight;
                    const name = shortName(project);
                    const localized = projectTranslations[locale][project.id];

                    let transform: string;
                    let opacity: number;
                    let zIndex: number;

                    if (isActive) {
                      transform = "translate3d(0%, 0, 0) scale(1) rotateY(0deg)";
                      opacity = 1;
                      zIndex = 30;
                    } else if (isLeft) {
                      transform = "translate3d(-14%, 0, 0) scale(0.88) rotateY(10deg)";
                      opacity = 0.68;
                      zIndex = 20;
                    } else if (isRight) {
                      transform = "translate3d(14%, 0, 0) scale(0.88) rotateY(-10deg)";
                      opacity = 0.68;
                      zIndex = 20;
                    } else {
                      transform = "translate3d(0%, 0, 0) scale(0.76) rotateY(0deg)";
                      opacity = 0.14;
                      zIndex = 10;
                    }

                    return (
                      <article
                        key={project.id}
                        data-carousel-card=""
                        data-project-card={project.id}
                        data-carousel-offset={offset}
                        data-active={isActive}
                        aria-hidden={!isActive}
                        onClick={isFlank ? () => rotateTo(index) : undefined}
                        style={{
                          transform,
                          opacity,
                          zIndex,
                        }}
                        className={`liquid-glass-elevated col-start-1 row-start-1 rounded-[26px] p-5 sm:p-8 lg:p-9 ${
                          isActive
                            ? "pointer-events-auto"
                            : isFlank
                              ? "cursor-pointer select-none hover:border-[var(--border-strong)]"
                              : "pointer-events-none select-none"
                        }`}
                      >
                        <div
                          data-carousel-body=""
                          className={`grid items-center gap-6 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-8 ${
                            isActive
                              ? "translate-y-0 opacity-100"
                              : "pointer-events-none translate-y-1 opacity-0"
                          }`}
                        >
                          <div className="flex min-h-[240px] flex-col justify-center overflow-hidden rounded-2xl border border-line bg-[var(--glass-tint)] sm:aspect-[16/10] lg:aspect-auto lg:min-h-[300px]">
                            <ProjectPreview
                              projectId={project.id}
                              kind={`${localized.kind} · ${copy.filters[project.category]}`}
                              animateFlow={isActive}
                              stacked
                            />
                          </div>

                          <div className="min-w-0 text-left">
                            <h3 className="font-display text-[24px] font-bold leading-snug tracking-[-0.015em] text-foreground sm:text-[30px]">
                              {name}
                            </h3>
                            <p className="mt-3 text-[15px] leading-relaxed text-foreground-muted sm:text-base">
                              {localized.scope}
                            </p>
                            <p className="mt-2.5 text-[14px] font-medium leading-relaxed text-foreground sm:text-[15px]">
                              {localized.impact}
                            </p>
                            <p className="mt-4 border-t border-line pt-4 text-[13px] font-medium text-foreground-secondary sm:text-sm">
                              {project.tech.join(" · ")}
                            </p>
                            <a
                              href={project.repo}
                              target="_blank"
                              rel="noopener noreferrer"
                              id={`project-repo-${project.id}`}
                              tabIndex={isActive ? undefined : -1}
                              onClick={(event) => event.stopPropagation()}
                              className="group mt-5 inline-block text-[14px] font-semibold text-accent underline decoration-line-strong underline-offset-4 transition-opacity duration-150 hover:opacity-80 sm:text-[15px]"
                            >
                              <span>{copy.viewRepo(name)}</span>
                              <ArrowUpRight
                                className="ml-1 inline-block h-4 w-4 align-text-bottom transition-transform duration-150 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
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
                disabled={total <= 1}
                aria-label={copy.next}
                className="liquid-glass-control relative z-40 hidden h-12 w-12 shrink-0 items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35 sm:flex"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Bottom Progress Rail + Mobile Left/Right Arrows & Pause Control */}
            <div className="mx-auto mt-5 flex max-w-[840px] flex-col gap-4 sm:mt-6">
              {total > 1 && (
                <div
                  className="grid gap-2.5 sm:gap-3"
                  style={{
                    gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))`,
                  }}
                >
                  {filtered.map((project, index) => {
                    const isCurrent = index === safeIndex;
                    const label = projectTranslations[locale][project.id].tabLabel;

                    return (
                      <button
                        key={project.id}
                        type="button"
                        onClick={() => rotateTo(index)}
                        aria-label={copy.showProject(label)}
                        aria-current={isCurrent ? "true" : undefined}
                        className="group flex min-w-0 flex-col gap-2 rounded-xl px-2 py-2 text-left transition-colors duration-150 hover:bg-[var(--accent-soft)]/40"
                      >
                        <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-line">
                          {isCurrent && (
                            <span
                              ref={progressBarRef}
                              data-deck-progress=""
                              style={{ transform: "scaleX(0)" }}
                              className="block h-full w-full origin-left rounded-full bg-accent will-change-transform"
                            />
                          )}
                        </span>
                        <span
                          className={`truncate text-[13px] transition-colors duration-150 ${
                            isCurrent
                              ? "font-semibold text-foreground"
                              : "font-medium text-foreground-muted group-hover:text-foreground"
                          }`}
                        >
                          {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 sm:hidden">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={total <= 1}
                    aria-label={copy.prev}
                    className="liquid-glass-control flex h-10 w-10 items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={total <= 1}
                    aria-label={copy.next}
                    className="liquid-glass-control flex h-10 w-10 items-center justify-center rounded-full text-foreground disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <p
                  data-gallery-counter
                  className="text-sm font-semibold text-accent"
                >
                  {safeIndex + 1} / {total}
                </p>

                {total > 1 && (
                  <button
                    type="button"
                    data-gallery-autoplay
                    onClick={() => setUserPaused((paused) => !paused)}
                    aria-pressed={userPaused}
                    aria-label={userPaused ? copy.resumeAria : copy.pauseAria}
                    className="liquid-glass-control inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[13px] font-medium text-foreground"
                  >
                    {userPaused ? (
                      <>
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.resume}</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{copy.pause}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
