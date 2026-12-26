"use client";

import { useEffect, useRef } from "react";

export default function PetalArcBackdrop() {
  const layerARef = useRef<HTMLDivElement>(null);
  const layerBRef = useRef<HTMLDivElement>(null);
  const layerCRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;
    // Browsers with scroll-driven animations move the washes themselves (globals.css), without this script.
    if (CSS.supports("animation-timeline: scroll()")) return;

    let rafId = 0;

    const updateParallax = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      if (layerARef.current) {
        layerARef.current.style.transform = `translate3d(0, ${Math.round(progress * -44)}px, 0)`;
      }
      if (layerBRef.current) {
        layerBRef.current.style.transform = `translate3d(0, ${Math.round(progress * 52)}px, 0)`;
      }
      if (layerCRef.current) {
        layerCRef.current.style.transform = `translate3d(0, ${Math.round(progress * -32)}px, 0)`;
      }
    };

    const handleScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  return (
    <div
      data-petal-backdrop
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Pure wide radial gradients without heavy CSS filter: blur() for lightweight 60fps painting */}
      <div ref={layerARef} className="absolute inset-0">
        <div
          data-petal-arc="a"
          className="absolute -left-[22%] -top-[20%] h-[76vw] min-h-[520px] w-[86vw] min-w-[520px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 46% 46%, var(--arc-teal) 0%, transparent 66%)",
          }}
        />
      </div>
      <div ref={layerBRef} className="absolute inset-0">
        <div
          data-petal-arc="b"
          className="absolute -right-[22%] top-[2%] h-[82vw] min-h-[560px] w-[90vw] min-w-[560px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, var(--arc-violet) 0%, transparent 66%)",
          }}
        />
      </div>
      <div ref={layerCRef} className="absolute inset-0">
        <div
          data-petal-arc="c"
          className="absolute -bottom-[24%] left-[10%] h-[72vw] min-h-[480px] w-[84vw] min-w-[520px] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, var(--arc-pink) 0%, transparent 68%)",
          }}
        />
      </div>
    </div>
  );
}
