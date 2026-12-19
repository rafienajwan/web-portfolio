"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Menu, X } from "lucide-react";
import { CV_URL } from "@/data/links";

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

const navLinks = [
  { href: "#about", label: "Focus" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#contact", label: "Contact" },
];

const focusableSelector = [
  "a[href]",
  "button:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function getFocusableElements(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>(focusableSelector)).filter(
    (element) => !element.hasAttribute("hidden") && element.getAttribute("aria-hidden") !== "true",
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const activeTheme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );

  const logoRef = useRef<HTMLAnchorElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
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

  useEffect(() => {
    const syncInitial = window.requestAnimationFrame(() => {
      setScrolled(window.scrollY > 24);
    });

    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        returnFocusRef.current = logoRef.current;
        setMobileOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(syncInitial);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const closeMobileMenu = (focusTarget: "trigger" | "logo" | "none" = "trigger") => {
    returnFocusRef.current =
      focusTarget === "none"
        ? null
        : focusTarget === "logo"
          ? logoRef.current
          : toggleRef.current;
    setMobileOpen(false);
  };

  const toggleMobileMenu = () => {
    if (mobileOpen) {
      closeMobileMenu();
      return;
    }

    returnFocusRef.current = toggleRef.current;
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
        data-navigation-shell
        data-scrolled={scrolled}
        className={`fixed inset-x-0 top-0 z-30 transition-[background-color,border-color,backdrop-filter] duration-200 ease-out ${
          scrolled
            ? "border-b border-[var(--glass-border)] bg-[var(--glass-surface)] backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <nav
          className="mx-auto flex h-18 w-full max-w-[1180px] items-center justify-between px-5 sm:px-8 xl:px-0"
          aria-label="Main navigation"
        >
          <a
            ref={logoRef}
            href="#hero"
            className="text-xl font-bold tracking-tight text-foreground transition-colors duration-150 hover:text-accent"
            aria-label="Anjas - back to top"
          >
            Anjas
          </a>

          <div className="hidden items-center gap-7 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-foreground-secondary transition-colors duration-150 hover:text-accent"
              >
                {link.label}
              </a>
            ))}

            <div
              role="radiogroup"
              aria-label="Color theme"
              data-theme-switcher
              onKeyDown={handleThemeKeyDown}
              className="liquid-glass-control inline-flex items-center gap-0.5 rounded-xl p-1"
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
                    className={`min-h-8 rounded-lg px-3 text-sm font-medium transition-[background-color,color,box-shadow] duration-150 ${
                      active
                        ? "bg-[var(--glass-elevated)] font-semibold text-foreground shadow-xs"
                        : "text-foreground-muted hover:text-foreground"
                    }`}
                  >
                    {mode === "light" ? "Light" : "Dark"}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="liquid-glass-control flex h-10 w-10 items-center justify-center rounded-xl text-foreground md:hidden"
            onClick={toggleMobileMenu}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </nav>
      </header>

      {mobileOpen && (
        <>
          <div
            data-mobile-menu-backdrop
            aria-hidden="true"
            className="fixed inset-0 z-40 cursor-default bg-black/40 backdrop-blur-sm md:hidden"
            onClick={() => closeMobileMenu()}
          />

          <div
            ref={dialogRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-menu-title"
            tabIndex={-1}
            className="liquid-glass fixed bottom-0 right-0 top-0 z-[60] flex w-[min(82vw,300px)] flex-col overflow-y-auto rounded-none border-l border-[var(--glass-border)] md:hidden"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
              <span id="mobile-menu-title" className="text-xl font-bold text-foreground">
                Anjas
              </span>
              <button
                data-menu-initial-focus
                type="button"
                onClick={() => closeMobileMenu()}
                className="liquid-glass-control flex h-9 w-9 items-center justify-center rounded-lg text-foreground"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 px-4 py-5" aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => closeMobileMenu("none")}
                  className="flex min-h-11 items-center rounded-xl px-3.5 text-[15px] font-medium text-foreground transition-colors duration-150 hover:bg-[var(--accent-soft)] hover:text-accent"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={CV_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => closeMobileMenu("none")}
                className="flex min-h-11 items-center rounded-xl px-3.5 text-[15px] font-medium text-accent transition-colors duration-150 hover:bg-[var(--accent-soft)]"
              >
                Open CV
              </a>
            </nav>

            <div className="shrink-0 border-t border-line p-4">
              <div
                role="radiogroup"
                aria-label="Mobile color theme"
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
                      className={`min-h-9 flex-1 rounded-lg text-[13px] font-medium transition-[background-color,color] duration-150 ${
                        active
                          ? "bg-[var(--glass-elevated)] font-semibold text-foreground"
                          : "text-foreground-muted hover:text-foreground"
                      }`}
                    >
                      {mode === "light" ? "Light" : "Dark"}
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
