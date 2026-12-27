"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { DESK, DISTANCE, pictureOf } from "@/data/desk";
import { addPart } from "@/lib/frames";
import type { ObjectName } from "@/lib/shapes";

const pictures = (name: ObjectName) =>
  ({ "--light": `url(${pictureOf(name, "light")})`, "--dark": `url(${pictureOf(name, "dark")})` }) as CSSProperties;

/**
 * An object from the opening that lies on the page, behind the content and in its free places. It is a picture and part of
 * its section, so the browser scrolls it like any other and it can neither tremble nor come late.
 *
 * Wide windows show those with a `side`, in the margin beside the column. Narrow ones show those with `left`, in the gaps
 * between sections. `down` is the share of the section's height, `width` that of the picture in pixels. `fit` says how much
 * wider than the margin the picture may be, because it has empty edges.
 */
export default function DeskObject({
  name,
  down,
  side,
  left,
  width,
  tilt = 0,
  fit = 1.15,
}: {
  name: ObjectName;
  down: number;
  side?: "left" | "right";
  left?: string;
  width: number;
  tilt?: number;
  fit?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // The loop marks it while it is out of sight, and the style sheet then stops its drifting.
  useEffect(() => (ref.current ? addPart(ref.current, { draw: () => {} }).remove : undefined), []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-desk-object={side ?? "gap"}
      style={{ ...pictures(name), "--w": `${width}px`, "--left": left, "--fit": fit, top: `${down * 100}%`, rotate: `${tilt}deg` } as CSSProperties}
    >
      <div data-desk-picture="" />
    </div>
  );
}

/** The opening as pictures: there with the page itself, until the 3D scene stands in exactly the same place. */
export function DeskPoster() {
  return (
    <div data-desk-poster="" aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-lvh overflow-hidden">
      {(Object.keys(DESK) as ObjectName[]).map((name) => {
        const { wide, tall, frame } = DESK[name];
        const place = ({ at: [x, y, z], size }: typeof wide) => {
          const near = DISTANCE / (DISTANCE - z);
          return [x * 50 * near, y * near, frame * size * near];
        };
        const [w, t] = [place(wide), place(tall)];
        return (
          <div
            key={name}
            data-desk-picture=""
            style={
              {
                ...pictures(name),
                "--wx": `${w[0].toFixed(3)}%`,
                "--wy": w[1].toFixed(4),
                "--ws": w[2].toFixed(4),
                "--tx": `${t[0].toFixed(3)}%`,
                "--ty": t[1].toFixed(4),
                "--ts": t[2].toFixed(4),
              } as CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
