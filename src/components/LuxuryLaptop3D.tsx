"use client";

import { useEffect, useRef, type Ref } from "react";
import LaptopScenes from "./LaptopScenes";
import { addPart, hush } from "@/lib/frames";
import { dropTo, laptopPose, shutSpan, type LaptopPose, type LaptopSize } from "@/lib/laptopPose";
import { turnPoints, turnTime, watchTurn, type TurnPoints } from "@/lib/laptopTurn";

/** Phones and tablets, whatever their size. Everything else has a mouse or trackpad. */
const TOUCH = "(hover: none) and (pointer: coarse)";

/** Points along a turn that are handed to the browser. */
const SAMPLES = 48;
/** The shut laptop comes to lie this far above the end of its section. */
const FLOOR = 24;
/** The scroll speed is taken over this long, so one notch of a wheel does not count as a rush. */
const PACE_MS = 300;

const REST = "rotateX(8deg) rotateY(-14deg)";
const REST_STILL = "rotateX(8deg) rotateY(-12deg)";

/** The inside of the lid with its screen. The shade over the screen dims it as the lid closes. */
function LaptopLid({ ref, shadeRef }: { ref: Ref<HTMLDivElement>; shadeRef: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      data-laptop-lid=""
      className="relative mx-auto aspect-[16/10] w-[90%] origin-bottom rounded-t-[18px] rounded-b-[5px] border border-[#9A9CA3] bg-gradient-to-br from-[#1B1B1E] via-[#101012] to-[#0A0A0C] p-[8px] shadow-[0_24px_56px_-24px_rgba(14,15,45,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] sm:rounded-t-[24px] sm:p-[11px]"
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
      <div className="pointer-events-none absolute inset-x-8 -top-px h-[2px] rounded-full bg-gradient-to-r from-transparent via-white/70 to-transparent" />
    </div>
  );
}

/** Front edge of the grey aluminium base, the same metal as in the opening (materials.ts). */
function LaptopBase({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div
      ref={ref}
      data-laptop-base=""
      className="relative mx-auto h-[16px] w-full rounded-b-[14px] rounded-t-[3px] border-t border-[#C9CBD0] bg-gradient-to-b from-[#A6A8AF] via-[#85878E] to-[#5B5D63] shadow-[0_22px_36px_-14px_rgba(14,15,45,0.52)] sm:h-[22px]"
    >
      <div className="mx-auto h-[5px] w-[72px] rounded-b-md bg-[#5B5D63] shadow-[inset_0_1px_0_rgba(0,0,0,0.22)] sm:w-[96px]" />
      <div className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/45 to-transparent" />
    </div>
  );
}

/** Top of the base: keyboard and trackpad. Out of sight until the view rises. Its upper edge is the one in front. */
function LaptopDeck() {
  return (
    <div className="flex aspect-[16/9] w-full flex-col-reverse items-center gap-[7%] rounded-b-[6px] rounded-t-[14px] border border-[#8B8D94] bg-gradient-to-t from-[#9A9CA3] to-[#85878E] px-[8%] pb-[3%] pt-[3%] shadow-[0_0_44px_6px_rgba(14,15,45,0.32)]">
      <div
        className="w-full flex-1 rounded-[6px]"
        style={{
          background:
            "repeating-linear-gradient(90deg, transparent 0 6.4%, #0b0b0d 6.4% 7.14%), repeating-linear-gradient(0deg, #1c1d20 0 17%, #0b0b0d 17% 20%)",
        }}
      />
      <div className="h-[26%] w-[34%] rounded-[6px] border border-[#7D7F86] bg-[#8F9198]" />
    </div>
  );
}

/** The outside of the lid: what the visitor sees of a shut laptop. */
function LaptopCover() {
  return (
    <div
      data-laptop-cover=""
      className="mx-auto aspect-[16/10] w-[90%] rounded-b-[5px] rounded-t-[18px] border border-[#C9CBD0] bg-[linear-gradient(200deg,#B7B9BF_0%,#989AA1_34%,#7F8188_72%,#6D6F75_100%)] sm:rounded-t-[24px]"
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
 * The scroll only says when to turn. The turn itself is handed to the browser as finished animations and plays at its
 * own pace, which laptopTurn.ts sets. While it shuts it sinks to the end of its section, so it stays in view longer.
 */
export default function LuxuryLaptop3D() {
  const rootRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const lidPartRef = useRef<HTMLDivElement>(null);
  const basePartRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const [deck, base, screen, cover] = [deckRef, baseRef, screenRef, coverRef].map((ref) => ref.current);
    const lidPart = lidPartRef.current;
    const basePart = basePartRef.current;
    const shade = shadeRef.current;
    if (!root || !deck || !base || !screen || !cover || !lidPart || !basePart || !shade) return;

    // With the opening the real 3D laptop stands here, and this one only keeps its place.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.intro) {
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
    const section = root.closest("section") ?? root;
    const size: LaptopSize = { lid: 1, base: 1, drop: 0 };
    let points: TurnPoints | null = null;

    const measure = (scroll: number) => {
      const { top } = root.getBoundingClientRect();
      size.lid = lidPart.offsetHeight;
      size.base = basePart.offsetHeight;
      size.drop = dropTo(section.getBoundingClientRect().bottom - top - FLOOR, size);
      return turnPoints({ top: top + scroll, shutTop: shutSpan(size).top });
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

    let wantsShut: ((scroll: number) => boolean) | null = null;
    let isShut = false;
    let trail: { scroll: number; now: number }[] = [];
    let run: { from: number; to: number; soft: boolean; parts: Animation[] } | null = null;

    /** Out of rest the poses start softly by themselves. Halfway, the way back gathers speed first. */
    const along = (from: number, to: number, soft: boolean, t: number) => from + (to - from) * (soft ? t * t * (2 - t) : t);
    const standing = () =>
      run ? along(run.from, run.to, run.soft, run.parts[0].effect?.getComputedTiming().progress ?? 1) : Number(isShut);
    const pace = () => {
      const [first, last] = [trail[0], trail[trail.length - 1]];
      return Math.abs(last.scroll - first.scroll) / Math.max(100, last.now - first.now);
    };

    const turnTo = (shut: boolean, at: TurnPoints) => {
      const from = standing();
      const to = Number(shut);
      const soft = run !== null;
      isShut = shut;
      run?.parts.forEach((part) => part.cancel());
      setOpen(false);
      if (touch) hush(true);

      const poses = Array.from({ length: SAMPLES + 1 }, (_, step) => laptopPose(along(from, to, soft, step / SAMPLES), size));
      const full = turnTime(shut, at, pace());
      const duration = Math.max(full * Math.abs(to - from), full * 0.4);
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

    [deck, cover].forEach((node) => (node.style.visibility = "visible"));
    const part = addPart(
      root,
      {
        measure: ({ scroll }) => {
          const next = measure(scroll);
          const moved = !points || Math.abs(next.shut - points.shut) + Math.abs(next.open - points.open) > 1;
          if (moved) wantsShut = watchTurn(next, scroll, points ? isShut : undefined);
          points = next;
          if (!run && wantsShut) standAs(wantsShut(scroll));
        },
        arrive: ({ scroll }) => {
          if (!run && wantsShut) standAs(wantsShut(scroll));
        },
        draw: ({ scroll, now }) => {
          trail = [...trail.filter((step) => now - step.now < PACE_MS), { scroll, now }];
          const shut = wantsShut?.(scroll) ?? isShut;
          if (points && shut !== isShut) turnTo(shut, points);
        },
      },
      "100% 0px",
    );
    return () => {
      part.remove();
      run?.parts.forEach((animation) => animation.cancel());
      hush(false);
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
