"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { CV_URL } from "@/data/links";
import { uiCopy } from "@/data/translations";
import { addPart } from "@/lib/frames";
import { setDocumentLocale, useLocale, type Locale } from "@/lib/locale";

type ThemeMode = "light" | "dark";

const THEME_EVENT = "portfolio-theme-change";

function subscribeTheme(callback: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === "theme") callback();
  };
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getThemeSnapshot(): ThemeMode {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerThemeSnapshot(): ThemeMode {
  return "light";
}

function setDocumentTheme(nextTheme: ThemeMode) {
  document.documentElement.setAttribute("data-theme", nextTheme);
  try {
    localStorage.setItem("theme", nextTheme);
  } catch {
    // Ignore storage errors in restricted contexts.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}

const sectionIds = ["projects", "experience", "about", "contact"] as const;

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getFocusableElements(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>(focusableSelector)).filter(
    (element) =>
      !element.hasAttribute("hidden") && element.getAttribute("aria-hidden") !== "true",
  );
}

/**
 * Bends what lies behind the edge of the bar, as thick glass does. Only Chromium can use an SVG filter there; every
 * other browser shows the same bar without the bend. `target` gets the filter once its size is known.
 */
function LiquidLens({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const bar = target.current;
    if (!bar || !("chrome" in window) || window.matchMedia("(max-width: 767px)").matches) return;
    const observer = new ResizeObserver(() => setSize({ width: bar.offsetWidth, height: bar.offsetHeight }));
    observer.observe(bar);
    return () => observer.disconnect();
  }, [target]);
  const { width, height } = size;
  useEffect(() => {
    if (width) target.current?.setAttribute("data-lens", "");
  }, [target, width]);
  if (!width) return null;

  // Red pushes sideways and green up and down. Half of each is no push at all, which is the middle of the glass.
  const map = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="x"><stop offset="0" stop-color="#f00"/><stop offset="1" stop-color="#000"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop offset="0" stop-color="#0f0"/><stop offset="1" stop-color="#000"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="7"/></filter></defs><rect width="100%" height="100%" fill="url(#x)"/><rect width="100%" height="100%" fill="url(#y)" style="mix-blend-mode:screen"/><rect x="9" y="9" width="${width - 18}" height="${height - 18}" rx="${height / 2 - 9}" fill="#808000" filter="url(#b)"/></svg>`;
  return (
    <svg aria-hidden="true" className="absolute h-0 w-0">
      <filter id="liquid-lens" x="0" y="0" width={width} height={height} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feImage href={`data:image/svg+xml,${encodeURIComponent(map)}`} x="0" y="0" width={width} height={height} result="map" />
        <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="soft" />
        <feDisplacementMap in="soft" in2="map" scale="44" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}

/** On any other page than the home page, the entries lead back to its sections. The contact section is on every page. */
export default function Navbar({ onHome = true }: { onHome?: boolean }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  /** Closed, but still sliding out of the window. */
  const [menuLeaves, setMenuLeaves] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const locale = useLocale();
  const copy = uiCopy[locale].nav;

  const activeTheme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  const homePage = onHome ? "" : "/";
  const navLinks = [
    { section: "#projects", href: `${homePage}#projects`, label: copy.projects },
    { section: "#experience", href: `${homePage}#experience`, label: copy.experience },
    { section: "#about", href: `${homePage}#about`, label: copy.focus },
    { section: "#contact", href: "#contact", label: copy.contact },
  ];

  const headerRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLAnchorElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const handleThemeKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next: ThemeMode = activeTheme === "light" ? "dark" : "light";
    setDocumentTheme(next);
    const nextButton = event.currentTarget.querySelector<HTMLButtonElement>(
      `[data-theme-option="${next}"]`,
    );
    nextButton?.focus();
  };

  const handleLocaleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next: Locale = locale === "en" ? "id" : "en";
    setDocumentLocale(next);
    const nextButton = event.currentTarget.querySelector<HTMLButtonElement>(
      `[data-locale-option="${next}"]`,
    );
    nextButton?.focus();
  };

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    let atTop: boolean | null = null;

    const part = addPart(header, {
      draw: ({ scroll, start, end }) => {
        if (progressBarRef.current) {
          const ratio = Math.min(1, Math.max(0, (scroll - start) / (end - start)));
          progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }
        // React hears about a change, not about every frame.
        if (atTop !== scroll < start + 140) {
          atTop = scroll < start + 140;
          // On the home page the top belongs to no entry.
          if (atTop && onHome) setActiveSection("");
        }
      },
    });

    const handleResize = () => {
      if (window.innerWidth < 768) return;
      returnFocusRef.current = logoRef.current;
      setMobileOpen(false);
    };
    window.addEventListener("resize", handleResize, { passive: true });

    const observed = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    // The furthest section in the reading band is the current one. A long section never leaves the band while a
    // short one below it comes and goes, so it is not enough to hear about sections that arrive.
    const inBand = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) inBand.add(target);
          else inBand.delete(target);
        }
        const current = observed.findLast((section) => inBand.has(section));
        if (current) setActiveSection(`#${current.id}`);
      },
      { rootMargin: "-24% 0px -54% 0px" },
    );
    observed.forEach((section) => observer.observe(section));

    return () => {
      part.remove();
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [onHome]);

  const closeMobileMenu = (focusTarget: "trigger" | "logo" | "none" = "trigger") => {
    returnFocusRef.current =
      focusTarget === "none"
        ? null
        : focusTarget === "logo"
          ? logoRef.current
          : toggleRef.current;
    setMobileOpen(false);
    setMenuLeaves(true);
  };

  const toggleMobileMenu = () => {
    if (mobileOpen) {
      closeMobileMenu();
      return;
    }

    returnFocusRef.current = toggleRef.current;
    setMenuLeaves(false);
    setMobileOpen(true);
  };

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    const dialog = dialogRef.current;
    const returnFocus = returnFocusRef;
    root.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      dialog?.querySelector<HTMLElement>("[data-menu-initial-focus]")?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        returnFocus.current = toggleRef.current;
        setMobileOpen(false);
        setMenuLeaves(true);
        return;
      }

      if (event.key !== "Tab" || !dialog) {
        return;
      }

      const focusableElements = getFocusableElements(dialog);
      const firstElement = focusableElements.at(0);
      const lastElement = focusableElements.at(-1);

      if (!firstElement || !lastElement) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const activeElement = document.activeElement;
      const focusIsOutside = !activeElement || !dialog.contains(activeElement);

      if (event.shiftKey && (focusIsOutside || activeElement === firstElement)) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && (focusIsOutside || activeElement === lastElement)) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleKeyDown);
      root.style.overflow = previousOverflow;
      returnFocus.current?.focus({ preventScroll: true });
      returnFocus.current = null;
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        ref={headerRef}
        className="pointer-events-none fixed inset-x-0 top-3 z-30 flex justify-center px-4 sm:top-4 sm:px-6"
      >
        <LiquidLens target={barRef} />
        <nav
          ref={barRef}
          data-navigation-shell
          className="liquid-bar pointer-events-auto flex h-14 w-full max-w-[880px] items-center justify-between gap-4 pl-6 pr-1.5 sm:h-15 sm:pl-7 sm:pr-2"
          aria-label="Main navigation"
        >
          <Link
            ref={logoRef}
            href={`${homePage}#hero`}
            className="inline-flex min-h-11 items-center font-display text-xl font-bold tracking-[-0.02em] text-foreground transition-colors duration-150 hover:text-accent"
            aria-label={onHome ? copy.backToTop : copy.toHome}
          >
            Anjas
          </Link>

          <div className="hidden items-center gap-2 md:flex lg:gap-6">
            <div data-i18n-stage="" className="flex items-center">
              {navLinks.map((link) => {
                const isCurrent = activeSection === link.section;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isCurrent ? "location" : undefined}
                    className={`group relative inline-flex min-h-11 items-center px-3 text-sm transition-colors duration-200 lg:px-4 ${
                      isCurrent
                        ? "font-semibold text-foreground"
                        : "font-medium text-foreground-secondary hover:text-foreground"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`liquid-drop absolute inset-x-0 inset-y-1 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isCurrent ? "scale-100 opacity-100" : "scale-90 opacity-0 group-hover:scale-100 group-hover:opacity-60"
                      }`}
                    />
                    <span className="relative">{link.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <div
                role="radiogroup"
                aria-label={copy.languageLabel}
                data-locale-switcher
                onKeyDown={handleLocaleKeyDown}
                className="relative inline-grid grid-cols-2 items-center rounded-full bg-[var(--liquid-well)] p-1"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 left-1 top-1 liquid-drop w-[calc(50%-4px)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    transform:
                      locale === "id" ? "translate3d(100%, 0, 0)" : "translate3d(0, 0, 0)",
                  }}
                />
                {(["en", "id"] as const).map((code) => {
                  const active = locale === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      role="radio"
                      data-locale-option={code}
                      aria-checked={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => setDocumentLocale(code)}
                      className={`relative z-10 min-h-9 rounded-full px-2.5 text-[13px] pointer-coarse:min-h-11 pointer-coarse:min-w-11 transition-colors duration-150 ${
                        active
                          ? "font-semibold text-foreground"
                          : "font-medium text-foreground-secondary hover:text-foreground"
                      }`}
                    >
                      {code === "en" ? "EN" : "ID"}
                    </button>
                  );
                })}
              </div>

              <div
                role="radiogroup"
                aria-label={copy.themeLabel}
                data-theme-switcher
                onKeyDown={handleThemeKeyDown}
                className="relative inline-grid grid-cols-2 items-center rounded-full bg-[var(--liquid-well)] p-1"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 left-1 top-1 liquid-drop w-[calc(50%-4px)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    transform:
                      activeTheme === "dark" ? "translate3d(100%, 0, 0)" : "translate3d(0, 0, 0)",
                  }}
                />
                {(["light", "dark"] as const).map((mode) => {
                  const active = activeTheme === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      data-theme-option={mode}
                      aria-checked={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => setDocumentTheme(mode)}
                      className={`relative z-10 min-h-9 rounded-full px-3 text-sm pointer-coarse:min-h-11 transition-colors duration-150 ${
                        active
                          ? "font-semibold text-foreground"
                          : "font-medium text-foreground-secondary hover:text-foreground"
                      }`}
                    >
                      {mode === "light" ? copy.light : copy.dark}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--liquid-well)] text-foreground transition-transform duration-200 active:scale-95 md:hidden"
            onClick={toggleMobileMenu}
            aria-label={mobileOpen ? copy.closeMenu : copy.openMenu}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 bottom-0 h-[2px] overflow-hidden rounded-full">
            <div
              ref={progressBarRef}
              data-scroll-progress
              className="h-full w-full origin-left bg-accent/80"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
        </nav>
      </header>

      {(mobileOpen || menuLeaves) && (
        <>
          <div
            data-mobile-menu-backdrop
            data-leaves={mobileOpen ? undefined : ""}
            aria-hidden="true"
            className="fixed inset-0 z-40 cursor-default bg-black/40 backdrop-blur-sm md:hidden"
            onClick={() => closeMobileMenu()}
          />

          <div
            ref={dialogRef}
            id="mobile-menu"
            data-mobile-menu=""
            data-leaves={mobileOpen ? undefined : ""}
            inert={!mobileOpen}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget) setMenuLeaves(false);
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-menu-title"
            tabIndex={-1}
            className="surface-panel fixed! bottom-0 right-0 top-0 z-[60] flex w-[min(82vw,300px)] flex-col overflow-y-auto rounded-none border-l border-line md:hidden"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
              <span id="mobile-menu-title" className="font-display text-xl font-bold text-foreground">
                Anjas
              </span>
              <button
                data-menu-initial-focus
                type="button"
                onClick={() => closeMobileMenu()}
                className="liquid-glass-control flex h-11 w-11 items-center justify-center rounded-xl text-foreground"
                aria-label={copy.closeMenu}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 px-4 py-5" aria-label="Mobile navigation">
              {navLinks.map((link) => {
                const isCurrent = activeSection === link.section;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isCurrent ? "location" : undefined}
                    onClick={() => closeMobileMenu("none")}
                    className={`flex min-h-11 items-center rounded-xl px-3.5 text-[15px] font-medium transition-colors duration-150 ${
                      isCurrent
                        ? "bg-[var(--accent-soft)] text-accent"
                        : "text-foreground hover:bg-[var(--accent-soft)] hover:text-accent"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <a
                href={CV_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => closeMobileMenu("none")}
                className="flex min-h-11 items-center rounded-xl px-3.5 text-[15px] font-medium text-accent transition-colors duration-150 hover:bg-[var(--accent-soft)]"
              >
                {copy.openCv}
              </a>
            </nav>

            <div className="shrink-0 space-y-2.5 border-t border-line p-4">
              <div
                role="radiogroup"
                aria-label={copy.languageLabel}
                onKeyDown={handleLocaleKeyDown}
                className="flex w-full items-center gap-1 rounded-xl border border-line bg-[var(--glass-tint)] p-1"
              >
                {(["en", "id"] as const).map((code) => {
                  const active = locale === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      role="radio"
                      data-locale-option={code}
                      aria-checked={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => setDocumentLocale(code)}
                      className={`min-h-11 flex-1 rounded-lg text-[13px] font-medium transition-[background-color,color] duration-150 ${
                        active
                          ? "bg-[var(--glass-elevated)] font-semibold text-foreground"
                          : "text-foreground-muted hover:text-foreground"
                      }`}
                    >
                      {code === "en" ? "English" : "Indonesia"}
                    </button>
                  );
                })}
              </div>

              <div
                role="radiogroup"
                aria-label={copy.mobileThemeLabel}
                onKeyDown={handleThemeKeyDown}
                className="flex w-full items-center gap-1 rounded-xl border border-line bg-[var(--glass-tint)] p-1"
              >
                {(["light", "dark"] as const).map((mode) => {
                  const active = activeTheme === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      data-theme-option={mode}
                      aria-checked={active}
                      tabIndex={active ? 0 : -1}
                      onClick={() => setDocumentTheme(mode)}
                      className={`min-h-11 flex-1 rounded-lg text-[13px] font-medium transition-[background-color,color] duration-150 ${
                        active
                          ? "bg-[var(--glass-elevated)] font-semibold text-foreground"
                          : "text-foreground-muted hover:text-foreground"
                      }`}
                    >
                      {mode === "light" ? copy.light : copy.dark}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
