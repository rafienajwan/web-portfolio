"use client";

import { useEffect, useRef } from "react";
import { DeskPoster } from "@/components/DeskObject";
import LaptopScenes from "@/components/LaptopScenes";
import { uiCopy } from "@/data/translations";
import { addPart, follow } from "@/lib/frames";
import { useLocale } from "@/lib/locale";

/** The objects follow the scroll this softly, so one notch of a wheel is a glide and not a jump. */
const LAG_MS = 110;
const THROW_MS = 150;
/** How softly the objects follow the pointer. */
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
 * thrown out to the sides. Pictures of the same objects stand here until the 3D scene is ready.
 *
 * `data-intro` on <html> says how far it is. The script in layout.tsx sets it before the first paint, and without it
 * (no JavaScript, reduced motion, no WebGL) the page starts with the hero, which then shows LuxuryLaptop3D.tsx.
 */
export default function Opening() {
  const copy = uiCopy[useLocale()].opening;
  const holdRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const lengthRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const [root, stage, length] = [document.documentElement, stageRef.current, lengthRef.current];
    const [holdAt, holder, screen] = [holdRef.current, canvasRef.current, screenRef.current];
    const laptop = document.querySelector<HTMLElement>("#hero [data-luxury-laptop-3d]");
    const section = document.getElementById("hero");
    if (!root.dataset.intro || !stage || !length || !holdAt || !holder || !screen || !laptop || !section) return;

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
      section.style.removeProperty("--haze");
      window.scrollTo({ top, behavior: "instant" });
    };
    canvas.addEventListener("webglcontextlost", giveUp);

    const begin = async () => {
      const { createOpening, GONE_AT, LANDS_AT, SCREEN_FROM } = await import("@/lib/openingScene");
      if (stopped) return;
      const scene = await createOpening(canvas, window.matchMedia("(pointer: coarse)").matches);
      if (stopped) return scene.dispose();
      stop = scene.dispose;
      scene.resize(stage.clientWidth, stage.clientHeight);
      await scene.prepare();
      if (stopped) return;

      const look = { x: 0, y: 0 };
      const pointer = { x: 0, y: 0 };
      let slot = { x: 0, y: 0, width: 1 };
      let screenWidth = 1;
      let height = 1;
      let hero = 1;
      let landing = 0;
      let thrown = 0;
      let drift = 0;
      let drawnAt = 0;
      let drawnScroll = -1;
      let lidAt = -1;
      let pointedAt = performance.now();
      /** Something changed that needs a new picture although nothing moves. */
      let stale = true;
      let closing = false;
      let parked = false;

      /**
       * In front of the page the stage stays in the window. Once the laptop has landed the stage lies on the page around it,
       * so the browser scrolls both as one and nothing trembles.
       */
      const park = (on: boolean) => {
        holdAt.style.position = on ? "absolute" : "";
        holdAt.style.top = on ? `${Math.round(hero + slot.y - height / 2)}px` : "";
      };

      const part = addPart(
        stage,
        {
          measure: () => {
            height = stage.clientHeight;
            hero = length.offsetHeight;
            scene.resize(stage.clientWidth, height);
            const { x, y } = placeOf(laptop);
            slot = { x: x + laptop.offsetWidth / 2, y: y - hero + laptop.offsetHeight / 2, width: laptop.offsetWidth };
            // As large as it looks, so the letters stay sharp.
            screenWidth = Math.round(laptop.offsetWidth * 0.77);
            screen.style.width = `${screenWidth}px`;
            screen.style.height = `${screenWidth / 1.6}px`;
            // The hero may have moved, and the stage with it.
            if (parked) park(true);
            stale = true;
          },
          // After a reload further down the laptop already stands in the hero.
          arrive: ({ scroll }) => {
            landing = Math.min(1, scroll / hero / LANDS_AT);
            thrown = Math.min(1, landing / GONE_AT);
          },
          draw: ({ scroll, elapsed, now, scrolledAt }) => {
            const toLanding = Math.min(1, scroll / hero / LANDS_AT);
            landing = follow(landing, toLanding, elapsed, LAG_MS / 2);
            const toThrown = Math.min(1, toLanding / GONE_AT);
            thrown = follow(thrown, toThrown, elapsed, THROW_MS);
            if (Math.abs(thrown - toThrown) < 0.0004) thrown = toThrown;
            if (Math.abs(landing - toLanding) < 0.0004) landing = toLanding;
            const settled = landing === toLanding && thrown === toThrown;
            const down = landed(landing);
            if (down !== parked) {
              park(down);
              parked = down;
              stale = true;
            }

            // On the way back up the hero fades as a whole, photo included, and the photo pops out again only for someone who
            // has been all the way at the top.
            const was = root.dataset.intro;
            const wasDown = was === "landed" || was === "past" || was === "leaving";
            const state = down ? (was === "rising" || was === "landed" ? "landed" : "past") : scroll / hero <= 0.04 ? "shut" : wasDown ? "leaving" : "rising";
            if (was !== state) root.dataset.intro = state;
            // The hero comes out of the haze once the laptop has passed it. Never quite 0, so it is drawn beforehand.
            section.style.setProperty("--haze", Math.max(0.01, Math.min(1, (landing - GONE_AT) / 0.32)).toFixed(3));

            // It shuts on its way out of the window at the top.
            const middle = (hero + slot.y - scroll) / height;
            const open = Math.min(1, Math.max(0, (middle - 0.02) / 0.32));
            const shut = down ? 1 - open * open * (3 - 2 * open) : 0;

            // The objects drift as long as someone is here, and come to rest when nothing has happened for a while.
            const awake = now - Math.max(scrolledAt, pointedAt) < REST_AFTER_MS;
            drift = follow(drift, awake ? 1 : 0, elapsed, 900);
            look.x = follow(look.x, pointer.x, elapsed, LOOK_MS);
            look.y = follow(look.y, pointer.y, elapsed, LOOK_MS);
            const looking = !down && Math.abs(look.x - pointer.x) + Math.abs(look.y - pointer.y) > 0.002;

            const moves = !settled || looking || closing || scroll !== drawnScroll;
            if (down && !stale && !closing && shut === lidAt) return false;
            // Drifting alone needs no more than about forty pictures a second.
            if (!down && !stale && !moves && now - drawnAt < 22) return true;
            const rise = down ? 0.5 + slot.y / height : scroll / hero;
            closing = scene.draw({ rise, landing: down ? 1 : landing, thrown, shut, time: now, drift, look }, slot, moves ? elapsed : 0);
            [drawnAt, drawnScroll, lidAt, stale] = [now, scroll, shut, false];

            // The code on the laptop is a part of the page: sharp, in the visitor's language, and cheap to type.
            const share = Math.max(0, (landing - SCREEN_FROM) / (1 - SCREEN_FROM));
            const place = share > 0 ? scene.onScreen(screenWidth) : null;
            screen.toggleAttribute("data-on", place !== null && down);
            screen.style.opacity = place === null ? "0" : (share * share * (3 - 2 * share)).toFixed(3);
            if (place) screen.style.transform = place;
            return closing || !settled || looking || (!down && drift > 0.01);
          },
        },
        "100% 0px",
      );
      const onPointer = (event: PointerEvent) => {
        pointedAt = performance.now();
        if (landed(landing)) return;
        part.wake();
        if (event.pointerType !== "mouse") return;
        pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.y = 1 - (event.clientY / window.innerHeight) * 2;
      };
      const themes = new MutationObserver(() => {
        scene.light();
        stale = true;
        part.wake();
      });
      themes.observe(root, { attributeFilter: ["data-theme"] });
      window.addEventListener("pointermove", onPointer, { passive: true });
      stop = () => {
        themes.disconnect();
        window.removeEventListener("pointermove", onPointer);
        part.remove();
        park(false);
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
      <DeskPoster />
      <div ref={holdRef} className="pointer-events-none sticky inset-x-0 top-0 -z-10 h-0">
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
