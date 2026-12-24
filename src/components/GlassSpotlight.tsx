"use client";

import { useRef } from "react";

interface GlassSpotlightProps {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "article";
  "data-hero-enter"?: string;
  "data-contact-band"?: boolean;
}

export default function GlassSpotlight({
  children,
  className = "",
  as = "div",
  "data-hero-enter": heroEnter,
  "data-contact-band": contactBand,
}: GlassSpotlightProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--spot-x", `${Math.round(event.clientX - rect.left)}px`);
    node.style.setProperty("--spot-y", `${Math.round(event.clientY - rect.top)}px`);
    node.style.setProperty("--spot-opacity", "1");
  };

  const handlePointerLeave = () => {
    const node = ref.current;
    if (!node) return;
    node.style.setProperty("--spot-opacity", "0");
  };

  const Component = as;

  return (
    <Component
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      data-hero-enter={heroEnter}
      data-contact-band={contactBand ? "" : undefined}
      className={`glass-spotlight ${className}`}
    >
      {children}
    </Component>
  );
}
