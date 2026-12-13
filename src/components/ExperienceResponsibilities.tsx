"use client";

import { useEffect, useRef } from "react";

interface ExperienceResponsibilitiesProps {
  bullets: string[];
}

export default function ExperienceResponsibilities({
  bullets,
}: ExperienceResponsibilitiesProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  // Prerendered open so desktop never shifts on hydration; compact screens collapse it.
  useEffect(() => {
    const compactQuery = window.matchMedia("(max-width: 639px)");
    const setDisclosureState = (isCompact: boolean) => {
      if (detailsRef.current) {
        detailsRef.current.open = !isCompact;
      }
    };
    const handleChange = (event: MediaQueryListEvent) => {
      setDisclosureState(event.matches);
    };

    setDisclosureState(compactQuery.matches);
    compactQuery.addEventListener("change", handleChange);

    return () => {
      compactQuery.removeEventListener("change", handleChange);
    };
  }, []);

  return (
    <details ref={detailsRef} open className="mt-4 border-t border-line pt-1">
      <summary className="cursor-pointer py-3 text-sm leading-5 font-semibold text-action marker:text-action">
        Responsibilities
      </summary>
      <ul className="mt-1 space-y-2">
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
