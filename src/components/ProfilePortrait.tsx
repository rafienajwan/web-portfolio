"use client";

import { useRef } from "react";
import Image from "next/image";
import { useScatter } from "@/lib/useScatter";
import { Doodle } from "./ProjectOrnaments";

export default function ProfilePortrait() {
  const fieldRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLElement>(null);
  useScatter(fieldRef);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = frameRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    node.style.transform = `perspective(520px) rotateX(${(-ny * 10).toFixed(1)}deg) rotateY(${(nx * 10).toFixed(1)}deg) scale(1.03)`;
  };

  const handlePointerLeave = () => {
    const node = frameRef.current;
    if (!node) return;
    node.style.transform = "perspective(520px) rotateX(0deg) rotateY(0deg) scale(1)";
  };

  return (
    <div
      ref={fieldRef}
      data-portrait-field=""
      className="relative inline-flex shrink-0 items-center justify-center p-5 sm:p-6"
    >
      {/* Two loose pen loops around the photo. They turn as the page scrolls. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 text-accent/70">
        <span data-doodle="turn" className="block h-full w-full">
          <svg
            viewBox="0 0 200 200"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="h-full w-full"
          >
            <path d="M101 9c29-.8 56 13 73 35.5c17 22.5 21.5 53 13 79.5c-9 27-31 48.5-58 57.5c-26.5 9-57.5 5-80-12c-23-17-38.5-44.5-39.5-73.5C8.5 67.5 21.5 39.5 44 23.5C60.5 11.5 80.5 6.5 104 10.5" />
            <path
              strokeDasharray="1 9"
              d="M97 15c-26 1-50.5 15-65.5 36.5C17.5 72 14.5 99.5 23 123c8.5 24.5 29.5 44 54.5 51.5c24.5 6.5 52.5 2 72-14c20.5-16 32.5-41.5 32.5-67.5c0-25-12-49.5-32-64.5C135 18 116.5 13.5 97 15"
            />
          </svg>
        </span>
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-1 top-1 z-20 text-accent"
      >
        <span data-doodle="" className="block">
          <Doodle mark="leaf" className="h-6 w-6 sm:h-8 sm:w-8" />
        </span>
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-1 z-20 text-accent"
      >
        <span data-doodle="" className="block">
          <Doodle mark="star" className="h-5 w-5 sm:h-6 sm:w-6" />
        </span>
      </span>

      <figure
        ref={frameRef}
        data-hero-visual
        data-profile-portrait
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="group relative h-[148px] w-[148px] shrink-0 rounded-full p-2 shadow-[0_22px_48px_-14px_rgba(88,101,242,0.48)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-[164px] sm:w-[164px]"
      >
        {/* The light circles the frame for as long as the photo is on screen. Only this disc turns. */}
        <span data-portrait-light="" aria-hidden="true" className="absolute inset-0 rounded-full" />
        <span aria-hidden="true" className="absolute inset-[5px] rounded-full bg-white" />
        <div className="relative h-full w-full overflow-hidden rounded-full">
          <Image
            data-hero-image
            src="/assets/portfolio/profile-photo-real.jpg"
            alt="Portrait of Rafie Najwan Anjasmara (Anjas)"
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 639px) 132px, 148px"
            className="object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
        </div>
      </figure>
    </div>
  );
}
