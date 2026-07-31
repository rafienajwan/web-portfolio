"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

const navLinks = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#focus", label: "Focus" },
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
  const logoRef = useRef<HTMLAnchorElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const closeMobileMenu = (focusTarget: "trigger" | "logo" = "trigger") => {
    returnFocusRef.current = focusTarget === "logo" ? logoRef.current : toggleRef.current;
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
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        returnFocusRef.current = logoRef.current;
        setMobileOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const dialog = dialogRef.current;
    const returnFocus = returnFocusRef;
    document.body.style.overflow = "hidden";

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
      document.body.style.overflow = previousOverflow;
      returnFocus.current?.focus({ preventScroll: true });
      returnFocus.current = null;
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        data-navigation-shell
        className="fixed inset-x-0 top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md"
      >
        <nav
          className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between px-5 sm:px-8 lg:px-6"
          aria-label="Main navigation"
        >
          <a
            ref={logoRef}
            href="#hero"
            className="text-[15px] font-semibold text-foreground transition-colors duration-150 hover:text-action"
            aria-label="Jasss - back to top"
          >
            Jasss
          </a>

          <div className="hidden items-center gap-7 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[13px] text-foreground-muted transition-colors duration-150 hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </div>

          <a
            href="https://github.com/rafienajwan"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden min-h-9 items-center gap-2 rounded-control border border-line-strong bg-surface px-3.5 text-[13px] font-semibold text-foreground-secondary transition-colors duration-150 hover:border-action-border hover:bg-surface-raised hover:text-foreground md:inline-flex"
            aria-label="View Jasss on GitHub"
          >
            GitHub
          </a>

          <button
            ref={toggleRef}
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-control border border-transparent text-foreground-muted transition-colors duration-150 hover:border-line hover:bg-surface hover:text-foreground md:hidden"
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
            className="fixed inset-0 z-40 cursor-default bg-canvas/80 backdrop-blur-sm md:hidden"
            onClick={() => closeMobileMenu()}
          />

          <div
            ref={dialogRef}
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-menu-title"
            tabIndex={-1}
            className="fixed bottom-0 right-0 top-0 z-[60] flex w-[min(82vw,280px)] flex-col border-l border-line bg-surface-low shadow-[0_20px_60px_rgba(0,0,0,0.36)] md:hidden"
          >
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <span id="mobile-menu-title" className="text-sm font-semibold text-foreground">
                Navigation
              </span>
              <button
                data-menu-initial-focus
                type="button"
                onClick={() => closeMobileMenu()}
                className="flex h-9 w-9 items-center justify-center rounded-control border border-transparent text-foreground-muted transition-colors duration-150 hover:border-line hover:bg-surface hover:text-foreground"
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
                  onClick={() => closeMobileMenu()}
                  className="flex min-h-11 items-center rounded-control px-3 text-sm text-foreground-secondary transition-colors duration-150 hover:bg-surface hover:text-foreground"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <div className="border-t border-line p-4">
              <a
                href="https://github.com/rafienajwan"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => closeMobileMenu()}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-line-strong bg-surface text-sm font-semibold text-foreground-secondary transition-colors duration-150 hover:border-action-border hover:bg-surface-raised hover:text-foreground"
              >
                GitHub
              </a>
            </div>
          </div>
        </>
      )}
    </>
  );
}
