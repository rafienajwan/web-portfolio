"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useLocale } from "@/lib/locale";

export default function BackToTop() {
  const locale = useLocale();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rafId = 0;

    const checkScroll = () => {
      rafId = 0;
      setVisible(window.scrollY > 520);
    };

    const handleScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(checkScroll);
    };

    checkScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const handleClick = () => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  };

  const label = locale === "id" ? "Kembali ke atas" : "Back to top";

  return (
    <button
      type="button"
      data-back-to-top=""
      onClick={handleClick}
      aria-label={label}
      tabIndex={visible ? 0 : -1}
      className={`liquid-glass-control fixed bottom-6 right-5 z-20 flex h-11 w-11 items-center justify-center rounded-full text-foreground shadow-[0_12px_28px_-10px_rgba(14,16,24,0.3)] transition-[transform,opacity,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:bottom-8 sm:right-8 ${
        visible
          ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
          : "pointer-events-none translate-y-4 scale-90 opacity-0"
      }`}
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
