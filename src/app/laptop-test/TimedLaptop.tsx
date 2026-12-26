"use client";

import { useEffect, useRef } from "react";
import { LaptopDeck, LaptopLid } from "@/components/LuxuryLaptop3D";
import { timedTurn } from "@/lib/timedTurn";

const REST = "rotateX(8deg) rotateY(-14deg)";
const REST_STILL = "rotateX(8deg) rotateY(-12deg)";

/**
 * Freezes the typing where it is and paints it into the lid, so the lid is one flat picture while it turns.
 * Returns the way back: typing goes on from the same place.
 */
function freezeTyping(root: HTMLElement) {
  const loops = Array.from(root.querySelectorAll<HTMLElement>("[data-code-cover], [data-code-cursor]"), (node) => ({
    node,
    at: node.getAnimations()[0]?.currentTime ?? 0,
    shift: new DOMMatrix(getComputedStyle(node).transform).m41,
    cover: node.hasAttribute("data-code-cover"),
  }));
  loops.forEach(({ node, shift, cover }) => {
    node.style.animation = "none";
    if (!cover) return;
    node.style.transform = "none";
    node.style.left = `${shift}px`;
  });
  return () =>
    loops.forEach(({ node, at }) => {
      node.removeAttribute("style");
      const loop = node.getAnimations()[0];
      if (loop) loop.currentTime = at;
    });
}

/** Out of sight the typing stops. */
function pauseOffScreen(root: HTMLElement) {
  const watcher = new IntersectionObserver(([{ isIntersecting }]) => root.toggleAttribute("data-off-screen", !isIntersecting));
  watcher.observe(root);
  return () => watcher.disconnect();
}

const wantsStillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const frame = "pointer-events-none relative mx-auto w-full max-w-[740px] select-none";
const mark = "absolute left-1/2 top-1/2 h-14 w-px -translate-y-1/2";

/** The laptop as it is built today, turning by itself. */
export function TimedLaptop() {
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const [rootNode, lineNode, bodyNode, lidNode, shadeNode] = [root, line, body, lid, shade].map((ref) => ref.current);
    if (!rootNode || !lineNode || !bodyNode || !lidNode || !shadeNode) return;
    if (wantsStillness()) {
      bodyNode.style.transform = REST_STILL;
      return;
    }
    const seen = pauseOffScreen(rootNode as HTMLElement);
    const turn = timedTurn({
      mark: lineNode,
      layers: () => [
        { node: bodyNode, look: (pose) => ({ transform: pose.body }) },
        { node: lidNode, look: (pose) => ({ transform: `rotateX(${pose.lid.toFixed(2)}deg)` }) },
        { node: shadeNode, look: (pose) => ({ opacity: pose.shade.toFixed(3) }) },
      ],
      onLeave: () => rootNode.setAttribute("data-closing", ""),
      onOpen: () => rootNode.removeAttribute("data-closing"),
    });
    return () => {
      seen();
      turn();
    };
  }, []);

  return (
    <div ref={root} data-turning-laptop="timed" aria-hidden="true" className={frame} style={{ perspective: "1350px" }}>
      <span ref={line} className={mark} />
      <div
        ref={body}
        className="relative mx-auto w-full will-change-transform"
        style={{ transform: REST, transformStyle: "preserve-3d" }}
      >
        <LaptopLid ref={lid} shadeRef={shade} className="will-change-transform" />
        <LaptopDeck />
      </div>
    </div>
  );
}

/** The same turn from two flat layers, lid and base, without nested 3D. */
export function LightLaptop() {
  const root = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const lid = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const [rootNode, lineNode, baseNode, topNode, lidNode, shadeNode] = [root, line, base, top, lid, shade].map(
      (ref) => ref.current,
    );
    if (!rootNode || !lineNode || !baseNode || !topNode || !lidNode || !shadeNode) return;
    if (wantsStillness()) {
      baseNode.style.transform = REST_STILL;
      topNode.style.transform = REST_STILL;
      return;
    }
    let thaw = () => {};
    const seen = pauseOffScreen(rootNode as HTMLElement);
    const turn = timedTurn({
      mark: lineNode,
      layers: () => {
        // Both layers are as large as the laptop and turn around its middle. The hinge is this far below it.
        const hinge = lidNode.offsetHeight - topNode.offsetHeight / 2;
        return [
          { node: baseNode, look: (pose) => ({ transform: pose.body }) },
          {
            node: topNode,
            look: (pose) => ({
              transform: `${pose.body} translateY(${hinge}px) rotateX(${pose.lid.toFixed(2)}deg) translateY(${-hinge}px)`,
            }),
          },
          { node: shadeNode, look: (pose) => ({ opacity: pose.shade.toFixed(3) }) },
        ];
      },
      onLeave: () => {
        thaw = freezeTyping(rootNode as HTMLElement);
      },
      onOpen: () => thaw(),
    });
    return () => {
      seen();
      turn();
    };
  }, []);

  return (
    <div ref={root} data-turning-laptop="light" aria-hidden="true" className={frame}>
      <span ref={line} className={mark} />
      <div className="grid w-full" style={{ perspective: "1350px" }}>
        <div
          ref={top}
          className="col-start-1 row-start-1 pb-[16px] will-change-transform sm:pb-[22px]"
          style={{ transform: REST }}
        >
          <LaptopLid ref={lid} shadeRef={shade} />
        </div>
        <div
          ref={base}
          className="col-start-1 row-start-1 flex flex-col justify-end will-change-transform"
          style={{ transform: REST }}
        >
          <LaptopDeck />
        </div>
      </div>
    </div>
  );
}
