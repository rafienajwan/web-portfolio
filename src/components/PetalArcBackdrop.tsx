"use client";

import { useEffect, useRef } from "react";
import { addPart } from "@/lib/frames";

export default function PetalArcBackdrop() {
  const rootRef = useRef<HTMLDivElement>(null);
  const layerARef = useRef<HTMLDivElement>(null);
  const layerBRef = useRef<HTMLDivElement>(null);
  const layerCRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Browsers with scroll-driven animations move the washes themselves (globals.css), without this script.
    if (CSS.supports("animation-timeline: scroll()")) return;
    // On phones the washes stand still and share one layer: three more full-screen layers cost too much there.
    if (window.matchMedia("(max-width: 767px)").matches) return;

    const layers = [
      { node: layerARef.current, travel: -44 },
      { node: layerBRef.current, travel: 52 },
      { node: layerCRef.current, travel: -32 },
    ];
    return addPart(root, {
      draw: ({ scroll, end }) => {
        const progress = Math.min(1, Math.max(0, scroll / end));
        layers.forEach(({ node, travel }) => {
          if (node) node.style.transform = `translate3d(0, ${Math.round(progress * travel)}px, 0)`;
        });
      },
    }).remove;
  }, []);

  return (
    <div
      ref={rootRef}
      data-petal-backdrop
      aria-hidden="true"
      // As high as the window with Safari's toolbar hidden, so the sliding toolbar never resizes and repaints it.
      className="pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh overflow-hidden"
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
        <div data-glass="sheet" className="-left-[70px] top-[15%] h-[230px] w-[190px] -rotate-[18deg] md:-left-[7vw] md:h-[31vw] md:w-[25vw]" />
        <div data-glass="sheet" className="left-[52px] top-[35%] h-[120px] w-[104px] rotate-[10deg] md:left-[10vw] md:top-[52%] md:h-[14vw] md:w-[12vw]" />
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
        <div data-glass="sheet" className="-right-[84px] top-[44%] h-[240px] w-[190px] rotate-[16deg] md:-right-[8vw] md:top-[38%] md:h-[32vw] md:w-[25vw]" />
        <div data-glass="disc" className="right-[44px] top-[36%] w-[120px] md:right-[11vw] md:top-[20%] md:w-[15vw]" />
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
        <div data-glass="disc" className="-left-[46px] bottom-[5%] w-[170px] md:left-[3vw] md:bottom-[-9%] md:w-[19vw]" />
        <div data-glass="sheet" className="bottom-[12%] left-[92px] h-[54px] w-[150px] -rotate-[12deg] md:bottom-[7%] md:left-[17vw] md:h-[6vw] md:w-[18vw]" />
      </div>
    </div>
  );
}
