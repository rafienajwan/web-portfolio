"use client";

import { useState, type CSSProperties } from "react";
import { laptopScenes } from "@/data/laptopScenes";
import { useLocale } from "@/lib/locale";

const TOKENS =
  /('[^']*')|(\b\d+\b)|\b(export|class|async|await|const|return|function|if|var|nil|def|try|except|string)\b|([A-Za-z_]\w*)(?=\()/g;
const COLORS = ["text-[#57F287]", "text-[#FDA220]", "text-[#9AA5FF]", "text-[#38BDF8]"];

/** Strings, numbers, keywords and calls in the colours of a code editor. */
function Highlighted({ line }: { line: string }) {
  const parts: React.ReactNode[] = [];
  let end = 0;
  for (const match of line.matchAll(TOKENS)) {
    const color = COLORS[match.slice(1).findIndex((group) => group !== undefined)];
    parts.push(line.slice(end, match.index));
    parts.push(
      <span key={match.index} className={color}>
        {match[0]}
      </span>,
    );
    end = match.index + match[0].length;
  }
  return [...parts, line.slice(end)];
}

/**
 * The hero laptop's screen: one short scene per project, each typed once and then followed by the next.
 *
 * All scenes lie in the same place and only the active one shows, so nothing changes size between them.
 * There is no timer: a scene lasts as long as its own animation (globals.css, "Laptop scenes"). Whatever stops
 * that animation, such as a closed lid, also stops the loop. Without the animation the first scene simply stands there.
 */
export default function LaptopScenes() {
  const locale = useLocale();
  const [active, setActive] = useState(0);

  return (
    <div
      data-scene-list=""
      onAnimationEnd={(event) => {
        if (event.animationName === "scene-life") setActive((active + 1) % laptopScenes.length);
      }}
    >
      {laptopScenes.map((scene, index) => (
        <div key={scene.id} data-laptop-scene={scene.id} data-active={index === active}>
          <div data-scene-head="">
            <span className="flex shrink-0 gap-[0.45em]">
              {["bg-[#FF5F56]", "bg-[#FFBD2E]", "bg-[#27C93F]"].map((color) => (
                <span key={color} className={`h-[0.62em] w-[0.62em] rounded-full ${color}`} />
              ))}
            </span>
            <span data-scene-project="" className="font-sans font-semibold text-white">
              {scene.project}
            </span>
            <span className="ml-auto font-mono text-[#BABCD9]">{scene.file}</span>
          </div>

          <div data-scene-code="" className="font-mono text-[#E2E8F0]">
            {scene.code.map((line, row) => (
              <div key={row} data-code-line="" style={{ "--line": row } as CSSProperties}>
                <Highlighted line={line} />
                {row === scene.code.length - 1 && <span data-code-cursor="" className="rounded-[1px] bg-[#5865F2]" />}
                {/* Hides the line and slides off it, so typing is a transform and never repaints the lid. */}
                <span data-code-cover="" className="bg-[#0D1021]" />
              </div>
            ))}
          </div>

          <p data-scene-status="" className="border border-[#57F287]/25 bg-[#1B1F30] font-mono text-[#57F287]">
            ✓ {scene.status[locale]}
          </p>
        </div>
      ))}
    </div>
  );
}
