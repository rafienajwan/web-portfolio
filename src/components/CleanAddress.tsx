"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Long enough for a link to be followed, which Next.js does a few frames after the click. */
const PATIENCE_MS = 1500;

function tidy() {
  if (window.location.hash) window.history.replaceState(null, "", window.location.pathname + window.location.search);
}

/**
 * Keeps section names such as #about out of the address bar. The links stay ordinary links: the browser goes to the section
 * first, and only then is the name taken away. The script in layout.tsx does the same for a reload, which starts at the top.
 */
export default function CleanAddress() {
  const pathname = usePathname();

  // A visit that begins at a section: the browser looks for it until the page has loaded.
  useEffect(() => {
    if (document.readyState === "complete") {
      const frame = requestAnimationFrame(tidy);
      return () => cancelAnimationFrame(frame);
    }
    const loaded = () => window.setTimeout(tidy, 100);
    window.addEventListener("load", loaded, { once: true });
    return () => window.removeEventListener("load", loaded);
  }, [pathname]);

  useEffect(() => {
    let frame = 0;
    // Next.js follows its links without a hashchange event.
    const onClick = (event: MouseEvent) => {
      if (!(event.target as Element).closest?.('a[href*="#"]')) return;
      const until = performance.now() + PATIENCE_MS;
      const wait = () => {
        if (window.location.hash) tidy();
        else if (performance.now() < until) frame = requestAnimationFrame(wait);
      };
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(wait);
    };
    window.addEventListener("click", onClick);
    window.addEventListener("hashchange", tidy);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", tidy);
    };
  }, []);

  return null;
}
