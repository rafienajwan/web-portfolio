"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { Doodle, type Mark } from "./ProjectOrnaments";
import { uiCopy } from "@/data/translations";
import { workAreas } from "@/data/workAreas";
import { useLocale } from "@/lib/locale";

const marks: Mark[] = ["star", "plus", "leaf", "tick", "pulse"];
const groups = workAreas.map((area, index) => ({
  id: area.id,
  /** How many names come before this group, so the marks keep their order across the groups. */
  first: workAreas.slice(0, index).reduce((count, before) => count + before.tags.length, 0),
  names: area.tags,
}));

/** Calm enough to read every name as it passes. */
const PX_PER_SECOND = 36;
/** A letter is about this wide, and a pen mark with the space around it exactly this wide. */
const LETTER_PX = 7.5;
const MARK_PX = 56;
/** Worked out from the names instead of measured on the page, and the row has one type size: so it is as fast everywhere. */
const roundSeconds = Math.round(
  workAreas.flatMap((area) => area.tags).reduce((width, name) => width + name.length * LETTER_PX + MARK_PX, 0) / PX_PER_SECOND,
);

/** A press longer than this is someone holding the row to read it, not a tap. */
const TAP_MS = 400;

/**
 * Every tool in one row that glides by on its own. After the last name comes the first.
 *
 * One CSS animation moves two equal lists by the width of one, so its end looks exactly like its start.
 * It waits for the fonts, because names that change width halfway would make it jump, and it rests out of sight.
 * Without JavaScript or with reduced motion the names simply stand there, wrapped (globals.css, "Tool ribbon").
 * Screen readers skip the row: the same names are listed right above it.
 */
export default function ToolRibbon() {
  const copy = uiCopy[useLocale()].about;
  const ref = useRef<HTMLDivElement>(null);
  const pressedAt = useRef(0);
  const [ready, setReady] = useState(false);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    let gone = false;
    document.fonts.ready.then(() => {
      if (!gone) setReady(true);
    });
    const watcher = new IntersectionObserver(([{ isIntersecting }]) => row.toggleAttribute("data-off-screen", !isIntersecting));
    watcher.observe(row);

    // A finger holds the row wherever it lets go again. The browser cancels the press when the page scrolls instead.
    const release = () => row.removeAttribute("data-held");
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    return () => {
      gone = true;
      watcher.disconnect();
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-tool-ribbon=""
      data-waiting={ready ? undefined : ""}
      data-stopped={stopped ? "" : undefined}
      className="relative z-10 mt-7 flex items-center border-t border-line pt-3"
    >
      <div
        data-ribbon-window=""
        aria-hidden="true"
        onPointerDown={(event) => {
          pressedAt.current = event.timeStamp;
          ref.current?.setAttribute("data-held", "");
        }}
        onClick={(event) => {
          if (event.timeStamp - pressedAt.current < TAP_MS) setStopped(!stopped);
        }}
        className="min-w-0 flex-1 text-sm font-medium text-foreground-muted"
      >
        <div data-ribbon-track="" style={{ animationDuration: `${roundSeconds}s` }}>
          {[0, 1].map((round) =>
            groups.map(({ id, first, names }) => (
              <div key={`${id}-${round}`} data-ribbon-group="" data-ribbon-copy={round ? "" : undefined}>
                {names.map((name, index) => (
                  <span key={name} className="inline-flex items-center gap-5 whitespace-nowrap">
                    {name}
                    <Doodle mark={marks[(first + index) % marks.length]} className="h-4 w-4 shrink-0 text-accent" />
                  </span>
                ))}
              </div>
            )),
          )}
        </div>
      </div>
      <button
        type="button"
        data-ribbon-switch=""
        aria-label={stopped ? copy.ribbonStart : copy.ribbonStop}
        onClick={() => setStopped(!stopped)}
        className="-mr-3 h-11 w-11 shrink-0 items-center justify-center rounded-full text-foreground-muted transition-colors duration-150 hover:text-foreground"
      >
        {stopped ? (
          <Play className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true" />
        ) : (
          <Pause className="h-3.5 w-3.5" fill="currentColor" strokeWidth={0.5} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
