"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const navLinks = [
  { href: "#about", label: "About" },
  { href: "#projects", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#focus", label: "Focus" },
  { href: "#contact", label: "Contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    const handler = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <header
        role="banner"
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "border-b border-[rgba(255,255,255,0.06)] bg-[#0d1117]/85 shadow-[0_1px_20px_rgba(0,0,0,0.3)] backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <nav
          className="mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between px-5 sm:px-8 lg:px-6"
          aria-label="Main navigation"
        >
          <a
            href="#"
            id="nav-logo"
            className="text-[15px] font-semibold tracking-tight text-[#f9fafb] transition-colors duration-200 hover:text-[#a78bfa]"
            aria-label="Jasss — back to top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            Jasss
          </a>

          {/* Desktop links */}
          <div className="hidden items-center gap-7 md:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className="cursor-pointer text-[13px] text-[#9ca3af] transition-colors duration-200 hover:text-[#f9fafb]"
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop CTA */}
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("#contact");
            }}
            className="hidden items-center gap-2 rounded-lg bg-[#a78bfa] px-4 py-1.5 text-[13px] font-semibold text-[#0d1117] transition-all duration-200 hover:bg-[#c4b5fd] active:scale-95 md:inline-flex"
          >
            Get in Touch
          </a>

          {/* Mobile hamburger */}
          <button
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-[#9ca3af] transition-all duration-200 hover:bg-[rgba(255,255,255,0.06)] hover:text-[#f9fafb] md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            id="nav-mobile-toggle"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-[rgba(13,17,23,0.7)] backdrop-blur-sm md:hidden"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />

            <motion.div
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={{ opacity: 0, x: "100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "100%" }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="fixed bottom-0 right-0 top-0 z-50 flex w-[260px] flex-col border-l border-[rgba(167,139,250,0.12)] bg-[#111827] shadow-2xl md:hidden"
            >
              <div className="flex h-14 items-center justify-between border-b border-[rgba(255,255,255,0.06)] px-5">
                <span className="text-sm font-semibold text-[#f9fafb]">Navigation</span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-[#9ca3af] transition-all hover:bg-[rgba(255,255,255,0.06)] hover:text-[#f9fafb]"
                  aria-label="Close navigation menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex-1 space-y-1 px-4 py-6" aria-label="Mobile navigation">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.href);
                    }}
                    className="flex cursor-pointer items-center rounded-lg px-3 py-2.5 text-sm text-[#d1d5db] transition-all duration-150 hover:bg-[rgba(255,255,255,0.06)] hover:text-[#f9fafb]"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              <div className="border-t border-[rgba(255,255,255,0.06)] px-4 pb-6 pt-4">
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick("#contact");
                  }}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#a78bfa] px-4 py-2.5 text-center text-sm font-semibold text-[#0d1117] shadow-md transition-all duration-200 hover:bg-[#c4b5fd] active:scale-95"
                >
                  Get in Touch
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
