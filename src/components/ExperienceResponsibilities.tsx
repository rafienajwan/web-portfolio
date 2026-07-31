"use client";

import { useEffect, useRef } from "react";

interface ExperienceResponsibilitiesProps {
  bullets: string[];
}

export default function ExperienceResponsibilities({
  bullets,
}: ExperienceResponsibilitiesProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 640px)");
    const setDisclosureState = (matches: boolean) => {
      if (detailsRef.current) {
        detailsRef.current.open = matches;
      }
    };
    const handleChange = (event: MediaQueryListEvent) => {
      setDisclosureState(event.matches);
    };

    setDisclosureState(desktopQuery.matches);
    desktopQuery.addEventListener("change", handleChange);

    return () => {
      desktopQuery.removeEventListener("change", handleChange);
    };
  }, []);

  return (
    <details
      ref={detailsRef}
      className="mt-4 border-t border-line pt-3"
    >
      <summary className="cursor-pointer text-sm font-semibold text-action marker:text-action">
        Responsibilities
      </summary>
      <ul className="mt-3 space-y-2">
        {bullets.map((bullet) => (
          <li
            key={bullet}
            className="flex items-start gap-2 text-sm leading-relaxed text-foreground-muted"
          >
            <span
              aria-hidden="true"
              className="mt-[0.65rem] h-1 w-1 shrink-0 rounded-full bg-foreground-subtle"
            />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}
