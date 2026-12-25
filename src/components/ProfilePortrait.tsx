"use client";

import { useRef } from "react";
import Image from "next/image";

export default function ProfilePortrait() {
  const frameRef = useRef<HTMLElement>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = frameRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    node.style.transform = `perspective(520px) rotateX(${(-ny * 9).toFixed(1)}deg) rotateY(${(nx * 9).toFixed(1)}deg) scale(1.02)`;
  };

  const handlePointerLeave = () => {
    const node = frameRef.current;
    if (!node) return;
    node.style.transform = "perspective(520px) rotateX(0deg) rotateY(0deg) scale(1)";
  };

  return (
    <figure
      ref={frameRef}
      data-hero-visual
      data-profile-portrait
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="group relative h-[100px] w-[88px] shrink-0 overflow-hidden rounded-[18px] border border-[var(--glass-border)] bg-white shadow-[0_12px_28px_-14px_rgba(14,16,24,0.28)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[148px] sm:w-[132px]"
    >
      <Image
        data-hero-image
        src="/assets/portfolio/profile-photo-real.jpg"
        alt="Portrait of Rafie Najwan Anjasmara (Anjas)"
        fill
        priority
        fetchPriority="high"
        sizes="(max-width: 639px) 88px, 132px"
        className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
      />
    </figure>
  );
}
