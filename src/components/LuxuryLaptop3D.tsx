"use client";

import { useEffect, useRef, type Ref } from "react";
import LaptopScenes from "./LaptopScenes";
import { addPart, follow, hush } from "@/lib/frames";
import { laptopPose, shutSpan, type LaptopPose, type LaptopSize } from "@/lib/laptopPose";
import { tiedRange, turnPoints, turnTime, watchTurn, type TurnPoints } from "@/lib/laptopTurn";

/** Phones and tablets, whatever their size. Everything else has a mouse or trackpad. */
const TOUCH = "(hover: none) and (pointer: coarse)";

/** How far, in milliseconds, the tied turn trails the scroll position. */
const TRAIL_MS = 70;
/** Points along a turn that are handed to the browser. */
const SAMPLES = 32;

const REST = "rotateX(8deg) rotateY(-14deg)";
const REST_STILL = "rotateX(8deg) rotateY(-12deg)";

/** The inside of the lid with its screen. The shade over the screen dims it as the lid closes. */
function LaptopLid({ ref, shadeRef }: { ref: Ref<HTMLDivElement>; shadeRef: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      data-laptop-lid=""
      className="relative mx-auto aspect-[16/10] w-[90%] origin-bottom rounded-t-[18px] rounded-b-[5px] border border-[#444A68] bg-gradient-to-br from-[#2F354F] via-[#1C2032] to-[#111422] p-[8px] shadow-[0_24px_56px_-24px_rgba(14,15,45,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] sm:rounded-t-[24px] sm:p-[11px]"
    >
      <div
        data-laptop-screen=""
        className="relative isolate h-full w-full overflow-hidden rounded-[11px] bg-[#0D1021] sm:rounded-[14px]"
      >
        <LaptopScenes />
        {/* The screen's glow lies over the code, so the covers never cut a hole in it. */}
        <div
          className="pointer-events-none absolute -right-8 -top-8 z-20 h-56 w-56 rounded-full sm:-right-6 sm:-top-6"
          style={{
            background:
              "radial-gradient(circle, rgba(88, 101, 242, 0.36) 0%, rgba(0, 176, 244, 0.14) 48%, transparent 72%)",
          }}
        />
      </div>

      {/* Dims the screen as the lid closes. Fading this one layer leaves the code below unpainted. */}
      <div
        ref={shadeRef}
        data-laptop-shade=""
        className="absolute inset-[8px] rounded-[11px] bg-[#0D1021] opacity-0 will-change-[opacity] sm:inset-[11px] sm:rounded-[14px]"
      />

      {/* Outer lid top specular metallic rim */}
      <div className="pointer-events-none absolute inset-x-8 -top-px h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#8891F2]/80 to-transparent" />
    </div>
  );
}

/** Front edge of the machined obsidian aluminum base. */
function LaptopBase({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      data-laptop-base=""
      className="relative mx-auto h-[16px] w-full rounded-b-[14px] rounded-t-[3px] border-t border-[#4B5272] bg-gradient-to-b from-[#303650] via-[#1C2032] to-[#111421] shadow-[0_22px_36px_-14px_rgba(14,15,45,0.52)] sm:h-[22px]"
    >
      <div className="mx-auto h-[5px] w-[72px] rounded-b-md bg-[#111421] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:w-[96px]" />
      <div className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#5865F2]/75 to-transparent" />
    </div>
  );
}

/** Top of the base: keyboard and trackpad. Out of sight until the view rises. Its upper edge is the one in front. */
function LaptopDeck() {
  return (
    <div className="flex aspect-[16/9] w-full flex-col-reverse items-center gap-[7%] rounded-b-[6px] rounded-t-[14px] border border-[#3A4060] bg-gradient-to-t from-[#262B40] to-[#1C2032] px-[8%] pb-[3%] pt-[3%] shadow-[0_0_44px_6px_rgba(14,15,45,0.32)]">
      <div
        className="w-full flex-1 rounded-[6px]"
        style={{
          background:
            "repeating-linear-gradient(90deg, transparent 0 6.4%, #1c2032 6.4% 7.14%), repeating-linear-gradient(0deg, #0d1021 0 17%, #1c2032 17% 20%)",
        }}
      />
      <div className="h-[26%] w-[34%] rounded-[6px] border border-[#3A4060] bg-[#22273B]" />
    </div>
  );
}

/** The outside of the lid: what the visitor sees of a shut laptop. */
function LaptopCover() {
  return (
    <div
      data-laptop-cover=""
      className="mx-auto aspect-[16/10] w-[90%] rounded-b-[5px] rounded-t-[18px] border border-[#525A7E] bg-[linear-gradient(200deg,#4A5276_0%,#2F354F_34%,#1C2032_72%,#161A2A_100%)] sm:rounded-t-[24px]"
    />
  );
}

/**
 * Freezes the scene on the screen where it is and paints it into the lid, so the lid is one flat picture while it turns.
 * Returns the way back: the scene goes on from the same place, and the loop with it.
 */
function freezeScene(root: HTMLElement) {
  const scene = root.querySelector<HTMLElement>('[data-laptop-scene][data-active="true"]');
  if (!scene) return () => {};
  const parts = [scene, ...scene.querySelectorAll<HTMLElement>("[data-code-cover], [data-code-cursor], [data-scene-status]")].map(
    (node) => {
      const { opacity, transform } = getComputedStyle(node);
      return { node, at: node.getAnimations()[0]?.currentTime ?? null, opacity, transform };
    },
  );
  parts.forEach(({ node, opacity, transform }) => {
    node.style.animation = "none";
    if (node.hasAttribute("data-code-cover")) {
      node.style.transform = "none";
      node.style.left = `${new DOMMatrix(transform).m41}px`;
    } else {
      node.style.opacity = opacity;
    }
  });
  return () =>
    parts.forEach(({ node, at }) => {
      node.removeAttribute("style");
      const animation = node.getAnimations()[0];
      if (animation && at !== null) animation.currentTime = at;
    });
}

type Look = Record<string, string>;

/**
 * A laptop that shuts as the visitor scrolls past and opens again on the way back.
 *
 * It is built from flat layers that share one perspective: base, deck, the two sides of the lid, and the shade.
 * On phones and tablets each turn is handed to the browser as finished animations and plays by itself, because
 * there the page scrolls ahead of the scripts. With a mouse or trackpad the turn follows the scroll.
 */
export default function LuxuryLaptop3D() {
  const rootRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLSpanElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const lidPartRef = useRef<HTMLDivElement>(null);
  const basePartRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const windowMark = windowRef.current;
    const [deck, base, screen, cover] = [deckRef, baseRef, screenRef, coverRef].map((ref) => ref.current);
    const lidPart = lidPartRef.current;
    const basePart = basePartRef.current;
    const shade = shadeRef.current;
    if (!root || !windowMark || !deck || !base || !screen || !cover || !lidPart || !basePart || !shade) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      base.style.transform = REST_STILL;
      screen.style.transform = REST_STILL;
      return;
    }

    const layers: { node: HTMLElement; look: (pose: LaptopPose) => Look }[] = [
      { node: base, look: (pose) => ({ transform: pose.base }) },
      // Shown and hidden while they are edge-on, so no browser has to work out which side it sees.
      { node: deck, look: (pose) => ({ transform: pose.deck, opacity: pose.above ? "1" : "0" }) },
      { node: screen, look: (pose) => ({ transform: pose.screen, opacity: pose.away ? "0" : "1" }) },
      { node: cover, look: (pose) => ({ transform: pose.cover, opacity: pose.away ? "1" : "0" }) },
      { node: shade, look: (pose) => ({ opacity: pose.shade.toFixed(3) }) },
    ];
    const touch = window.matchMedia(TOUCH).matches;
    const size: LaptopSize = { lid: 1, base: 1, drop: 0 };
    let top = 0;

    const measure = (scroll: number) => {
      size.lid = lidPart.offsetHeight;
      size.base = basePart.offsetHeight;
      // Beside the text there is room below the laptop. Lying lower, it stays in view longer.
      size.drop = touch ? 10 : size.lid * 0.24;
      top = root.getBoundingClientRect().top + scroll;
    };
    const stand = (p: number) => {
      const pose = laptopPose(p, size);
      layers.forEach(({ node, look }) => Object.assign(node.style, look(pose)));
    };

    let thaw: (() => void) | null = null;
    /** Typing goes on only while the laptop stands open. */
    const setOpen = (open: boolean) => {
      if (open === !thaw) return;
      if (open) thaw?.();
      thaw = open ? null : freezeScene(root);
    };

    const tied = () => {
      let range = 1;
      let shown = Number.NaN;
      const part = addPart(root, {
        measure: ({ scroll }) => {
          measure(scroll);
          range = tiedRange({ top, shutTop: shutSpan(size).top });
          shown = Number.NaN;
        },
        // Back in view it already stands as the scroll says, instead of catching up in front of the visitor.
        arrive: () => {
          shown = Number.NaN;
        },
        draw: ({ scroll, elapsed }) => {
          const target = Math.min(1, Math.max(0, scroll / range));
          const next = Math.abs(shown - target) > 0.0005 ? follow(shown, target, elapsed, TRAIL_MS) : target;
          if (next !== shown) {
            shown = next;
            setOpen(shown < 0.02);
            stand(shown);
          }
          return shown !== target;
        },
      });
      return part.remove;
    };

    const byItself = () => {
      let points: TurnPoints | null = null;
      let wantsShut: ((scroll: number) => boolean) | null = null;
      let isShut = false;
      let last = { scroll: 0, now: 0 };
      let speed = 0;
      let run: { from: number; to: number; soft: boolean; parts: Animation[] } | null = null;

      /** Out of rest the poses start softly by themselves. Halfway, the way back gathers speed first. */
      const along = (from: number, to: number, soft: boolean, t: number) => from + (to - from) * (soft ? t * t * (2 - t) : t);
      const standing = () =>
        run ? along(run.from, run.to, run.soft, run.parts[0].effect?.getComputedTiming().progress ?? 1) : Number(isShut);

      const turnTo = (shut: boolean) => {
        const from = standing();
        const to = Number(shut);
        const soft = run !== null;
        isShut = shut;
        run?.parts.forEach((part) => part.cancel());
        setOpen(false);
        hush(true);

        const poses = Array.from({ length: SAMPLES + 1 }, (_, step) => laptopPose(along(from, to, soft, step / SAMPLES), size));
        const full = turnTime(shut, points!, speed);
        const duration = Math.max(full * Math.abs(to - from), Math.min(full, 360));
        const parts = layers.map(({ node, look }) => {
          Object.assign(node.style, look(poses[SAMPLES]));
          return node.animate(poses.map(look), { duration });
        });
        parts[0].onfinish = () => {
          run = null;
          hush(false);
          if (!shut) setOpen(true);
        };
        run = { from, to, soft, parts };
      };
      /** After a reload further down, or on the way back from far below, it simply stands as it should. */
      const standAs = (shut: boolean) => {
        isShut = shut;
        setOpen(!shut);
        stand(Number(shut));
      };

      const part = addPart(
        root,
        {
          measure: ({ scroll }) => {
            measure(scroll);
            // The window is measured with Safari's toolbar shown, so the points stay put when it slides away.
            const next = turnPoints({
              top,
              height: size.lid + size.base,
              shutTop: shutSpan(size).top,
              window: windowMark.offsetHeight,
            });
            const moved = !points || Math.abs(next.shut - points.shut) + Math.abs(next.open - points.open) > 1;
            if (moved) wantsShut = watchTurn(next, scroll, points ? isShut : undefined);
            points = next;
            if (!run && wantsShut) standAs(wantsShut(scroll));
          },
          arrive: ({ scroll }) => {
            if (!run && wantsShut) standAs(wantsShut(scroll));
          },
          draw: ({ scroll, now }) => {
            if (now - last.now > 30) {
              speed = now - last.now < 400 ? Math.abs(scroll - last.scroll) / (now - last.now) : 0;
              last = { scroll, now };
            }
            const shut = wantsShut?.(scroll) ?? isShut;
            if (shut !== isShut) turnTo(shut);
          },
        },
        "100% 0px",
      );
      return () => {
        part.remove();
        run?.parts.forEach((animation) => animation.cancel());
        hush(false);
      };
    };

    [deck, cover].forEach((node) => (node.style.visibility = "visible"));
    const stop = touch ? byItself() : tied();
    return () => {
      stop();
      setOpen(true);
    };
  }, []);

  const layer = "col-start-1 row-start-1 will-change-transform";
  const belowLid = "pb-[16px] sm:pb-[22px]";

  return (
    <div
      ref={rootRef}
      data-luxury-laptop-3d
      aria-hidden="true"
      className="pointer-events-none relative mx-auto w-full max-w-[740px] select-none"
    >
      <span ref={windowRef} className="invisible absolute left-0 top-0 h-svh w-px" />
      <div className="grid w-full" style={{ perspective: "1350px" }}>
        <div ref={deckRef} className={`${layer} ${belowLid} invisible`}>
          <LaptopDeck />
        </div>
        <div ref={screenRef} className={`${layer} ${belowLid}`} style={{ transform: REST }}>
          <LaptopLid ref={lidPartRef} shadeRef={shadeRef} />
        </div>
        <div ref={coverRef} className={`${layer} ${belowLid} invisible`}>
          <LaptopCover />
        </div>
        <div ref={baseRef} className={`${layer} flex flex-col justify-end`} style={{ transform: REST }}>
          <LaptopBase ref={basePartRef} />
        </div>
      </div>
    </div>
  );
}
