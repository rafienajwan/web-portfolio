"use client";

import { useEffect, useRef } from "react";
import LaptopScenes from "@/components/LaptopScenes";
import { uiCopy } from "@/data/translations";
import { addPart, follow } from "@/lib/frames";
import { useLocale } from "@/lib/locale";

/** The objects follow the scroll this softly, so one notch of a wheel is a glide and not a jump. */
const LAG_MS = 110;
const WARM_UP_MS = 350;
/** How long the objects take to arrive, and how softly they follow the pointer. */
const ENTER_MS = 1100;
const LOOK_MS = 160;
/** Without a scroll or a move of the pointer for this long, everything comes to rest. */
const REST_AFTER_MS = 20000;

const landed = (landing: number) => landing > 0.995;

/** Brings the visitor into the page in one long glide. Any move of their own takes over at once. */
function glideTo(hero: HTMLElement) {
  const from = window.scrollY;
  const way = hero.offsetTop - from;
  const duration = Math.min(3200, 1500 + Math.abs(way) * 0.6);
  const begun = performance.now();
  const own = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    own.forEach((event) => window.removeEventListener(event, stop));
  };
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, now - begun) / duration);
    window.scrollTo({ top: from + way * (t * t * t * (t * (t * 6 - 15) + 10)), behavior: "instant" });
    if (t < 1) {
      frame = requestAnimationFrame(step);
      return;
    }
    stop();
    // The link has done what a link does: the address names the hero, and the keyboard goes on from there.
    window.location.hash = "hero";
  };
  own.forEach((event) => window.addEventListener(event, stop, { passive: true }));
  frame = requestAnimationFrame(step);
}

/** Where a part stands on the page. Unlike getBoundingClientRect it leaves out transforms that are still running. */
function placeOf(node: HTMLElement) {
  const place = { x: 0, y: 0 };
  for (let at: HTMLElement | null = node; at; at = at.offsetParent as HTMLElement | null) {
    place.x += at.offsetLeft;
    place.y += at.offsetTop;
  }
  return place;
}

/**
 * The opening: everything on a developer's desk floats in front of the page. Scrolling or the button leads in. The laptop
 * takes its place in the hero, where the code types on its screen, and shuts as the visitor scrolls on. The rest is
 * thrown out to the sides and lies along the page.
 *
 * `data-intro` on <html> says how far it is. The script in layout.tsx sets it before the first paint, and without it
 * (no JavaScript, reduced motion, no WebGL) the page starts with the hero, which then shows LuxuryLaptop3D.tsx.
 */
export default function Opening() {
  const copy = uiCopy[useLocale()].opening;
  const stageRef = useRef<HTMLDivElement>(null);
  const lengthRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const [root, stage, length] = [document.documentElement, stageRef.current, lengthRef.current];
    const [holder, screen] = [canvasRef.current, screenRef.current];
    const laptop = document.querySelector<HTMLElement>("#hero [data-luxury-laptop-3d]");
    const words = document.querySelector<HTMLElement>("#hero [data-hero-words]");
    if (!root.dataset.intro || !stage || !length || !holder || !screen || !laptop || !words) return;

    // A canvas of its own for every run: a graphics context that was given back cannot be used again.
    const canvas = document.createElement("canvas");
    canvas.className = "block h-full w-full";
    holder.replaceChildren(canvas);

    let stopped = false;
    let stop = () => {};
    /** Takes the opening away and leaves the visitor at the same place of the page. */
    const giveUp = () => {
      if (stopped) return;
      const top = Math.max(0, window.scrollY - length.offsetHeight);
      delete root.dataset.intro;
      words.style.opacity = "";
      window.scrollTo({ top, behavior: "instant" });
    };
    canvas.addEventListener("webglcontextlost", giveUp);

    const begin = async () => {
      const { createOpening, LANDS_AT } = await import("@/lib/openingScene");
      if (stopped) return;
      const scene = await createOpening(canvas, window.matchMedia("(pointer: coarse)").matches);
      if (stopped) return scene.dispose();
      stop = scene.dispose;
      scene.resize(stage.clientWidth, stage.clientHeight);
      // The browser draws the hero once, unseen, so its first real appearance costs nothing (globals.css).
      if (window.scrollY < stage.clientHeight && !window.location.hash) root.dataset.intro = "warming";
      await scene.prepare();
      await new Promise((resolve) => setTimeout(resolve, WARM_UP_MS));
      if (stopped) return;
      root.dataset.intro = "loading";

      let slot = { x: 0, y: 0, width: 1 };
      let entered = 0;
      const look = { x: 0, y: 0 };
      const pointer = { x: 0, y: 0 };
      let height = 1;
      let opening = 1;
      let progress = 0;
      let landing = 0;
      let screenWidth = 1;
      let drift = 0;
      let moving = false;
      let drawnAt = 0;
      let drawnScroll = -1;
      let pointedAt = performance.now();
      /** Whether the visitor has seen the opening. Someone who starts further down gets the hero as it is. */
      let seen = false;
      const targets = (scroll: number) => {
        const rise = Math.max(0, (scroll - opening) / height);
        return { rise, toProgress: Math.min(1, scroll / opening), toLanding: Math.min(1, rise / LANDS_AT) };
      };
      const part = addPart(stage, {
        measure: () => {
          height = stage.clientHeight;
          opening = length.offsetHeight - height;
          scene.resize(stage.clientWidth, height);
          const { x, y } = placeOf(laptop);
          slot = {
            x: x + laptop.offsetWidth / 2,
            y: y - length.offsetHeight + laptop.offsetHeight / 2,
            width: laptop.offsetWidth,
          };
          // As large as it looks, so the letters stay sharp.
          screenWidth = Math.round(laptop.offsetWidth * 0.77);
          screen.style.width = `${screenWidth}px`;
          screen.style.height = `${screenWidth / 1.6}px`;
          scene.settleIn((id) => {
            const section = document.getElementById(id);
            return section ? { top: placeOf(section).y, height: section.offsetHeight } : { top: 0, height: 0 };
          });
        },
        // After a reload further down everything already lies where it belongs.
        arrive: ({ scroll }) => {
          const { toProgress, toLanding } = targets(scroll);
          [progress, landing] = [toProgress, toLanding];
        },
        draw: ({ scroll, elapsed, now, scrolledAt }) => {
          const { rise, toProgress, toLanding } = targets(scroll);
          progress = follow(progress, toProgress, elapsed, LAG_MS);
          landing = follow(landing, toLanding, elapsed, LAG_MS / 2);
          const settled = Math.abs(progress - toProgress) < 0.0004 && Math.abs(landing - toLanding) < 0.0004;
          if (settled) [progress, landing] = [toProgress, toLanding];
          entered = Math.min(1, entered + elapsed / ENTER_MS);
          look.x = follow(look.x, pointer.x, elapsed, LOOK_MS);
          look.y = follow(look.y, pointer.y, elapsed, LOOK_MS);
          const looking = !landed(landing) && Math.abs(look.x - pointer.x) + Math.abs(look.y - pointer.y) > 0.002;

          const down = landed(landing);
          seen ||= !down;
          // The objects drift as long as someone is here, and come to rest when nothing has happened for a while.
          const awake = now - Math.max(scrolledAt, pointedAt) < REST_AFTER_MS;
          drift = follow(drift, awake ? 1 : 0, elapsed, 900);
          const still = settled && !moving && entered === 1 && !looking && scroll === drawnScroll;
          // Drifting alone needs no more than about forty pictures a second.
          if (still && now - drawnAt < 22) return true;
          const { inView, moving: busy } = scene.draw(
            { progress, rise, landing: down ? 1 : landing, scroll, entered, time: now, drift, look },
            slot,
            still ? 0 : elapsed,
          );
          moving = busy;
          drawnAt = now;
          drawnScroll = scroll;
          // The code on the laptop is a part of the page: sharp, in the visitor's language, and cheap to type.
          const place = down && rise < 2 ? scene.onScreen(screenWidth) : null;
          screen.toggleAttribute("data-on", place !== null);
          if (place) screen.style.transform = place;

          // The words come out of the haze once the laptop has passed them. Never quite 0, so they are drawn beforehand.
          words.style.opacity = down ? "" : Math.max(0.01, Math.min(1, (landing - 0.55) / 0.4)).toFixed(3);

          const state = down ? (seen ? "landed" : "past") : rise > 0.04 ? "rising" : progress > 0.03 ? "open" : "shut";
          if (root.dataset.intro !== state) root.dataset.intro = state;
          return !settled || moving || entered < 1 || looking || (inView && drift > 0.01);
        },
      });
      const onPointer = (event: PointerEvent) => {
        pointedAt = performance.now();
        part.wake();
        if (event.pointerType !== "mouse" || landed(landing)) return;
        pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.y = 1 - (event.clientY / window.innerHeight) * 2;
      };
      const themes = new MutationObserver(() => {
        scene.light();
        part.wake();
      });
      themes.observe(root, { attributeFilter: ["data-theme"] });
      window.addEventListener("pointermove", onPointer, { passive: true });
      stop = () => {
        themes.disconnect();
        window.removeEventListener("pointermove", onPointer);
        part.remove();
        scene.dispose();
      };
    };
    begin().catch(giveUp);

    return () => {
      stopped = true;
      canvas.removeEventListener("webglcontextlost", giveUp);
      stop();
    };
  }, []);

  return (
    <>
      <div className="pointer-events-none sticky top-0 -z-10 h-0">
        <div ref={stageRef} data-opening-stage="" aria-hidden="true" className="absolute inset-x-0 top-0 h-lvh overflow-hidden">
          <div ref={canvasRef} className="h-full w-full" />
          <div ref={screenRef} data-laptop-screen="" data-live-screen="" className="absolute left-0 top-0 origin-top-left overflow-hidden bg-[#0D1021]">
            <LaptopScenes />
          </div>
        </div>
      </div>
      <div ref={lengthRef} data-opening-length="">
        <div data-opening-words="" className="sticky top-0 flex h-svh items-end justify-center px-5 pb-5 sm:pb-7">
                      <a
              href="#hero"
              onClick={(event) => {
                const hero = document.getElementById("hero");
                if (!hero || event.ctrlKey || event.metaKey || event.shiftKey) return;
                event.preventDefault();
                glideTo(hero);
              }}
              className="inline-flex min-h-12 items-center rounded-full bg-foreground px-7 text-canvas transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97]"
            >
              {copy.enter}
            </a>
        </div>
      </div>
    </>
  );
}
