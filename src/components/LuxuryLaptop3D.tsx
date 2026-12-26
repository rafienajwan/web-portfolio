"use client";

import { useEffect, useRef } from "react";
import { addPart, follow } from "@/lib/frames";

/** How far, in milliseconds, the turn trails the scroll position. */
const TRAIL_MS = 70;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Hides one line of code and slides off it, so typing is a transform and never repaints the lid. */
function Cover() {
  return <span data-code-cover="" className="absolute inset-0 bg-[#0D1021]" />;
}

export default function LuxuryLaptop3D() {
  const rootRef = useRef<HTMLDivElement>(null);
  const chassisRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);

  // The page scroll turns the laptop, straight on the DOM without React renders.
  // 0% -> 65%: 3/4 swivel + banking turn while lid folds shut (0deg -> -88deg)
  // 48% -> 100%: closed monolith pitches flat downward (8deg -> 60deg) & pushes down
  useEffect(() => {
    const rootNode = rootRef.current;
    const chassisNode = chassisRef.current;
    const lidNode = lidRef.current;
    const shadeNode = shadeRef.current;
    if (!rootNode || !chassisNode || !lidNode || !shadeNode) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      chassisNode.style.transform = "rotateX(8deg) rotateY(-12deg)";
      return;
    }

    let range = 1;
    let shown = Number.NaN;

    const pose = (p: number) => {
      const closePhase = smoothstep(0, 0.65, p);
      const pushPhase = smoothstep(0.46, 1, p);

      const lidAngle = -(closePhase * 88);
      const swivelY = -14 + Math.sin(closePhase * Math.PI) * 26;
      const tiltZ = Math.sin(closePhase * Math.PI) * -3.5;
      const pitchX = 8 + pushPhase * 52;
      const pushY = pushPhase * 46;
      const pushScale = 1 - pushPhase * 0.14;

      chassisNode.style.transform = `translate3d(0, ${pushY.toFixed(1)}px, 0) scale(${pushScale.toFixed(4)}) rotateX(${pitchX.toFixed(2)}deg) rotateY(${swivelY.toFixed(2)}deg) rotateZ(${tiltZ.toFixed(2)}deg)`;
      lidNode.style.transform = `rotateX(${lidAngle.toFixed(2)}deg)`;
      shadeNode.style.opacity = Math.min(0.92, closePhase * 1.25).toFixed(3);
      // Typing rests while the lid moves, so the turn has the phone to itself.
      rootNode.toggleAttribute("data-closing", p > 0.04);
    };

    const part = addPart(rootNode, {
      measure: ({ height }) => {
        range = Math.max(360, Math.min(680, height * 0.78));
      },
      draw: ({ scroll, elapsed }) => {
        const target = Math.min(1, Math.max(0, scroll / range));
        const next = Math.abs(shown - target) > 0.0005 ? follow(shown, target, elapsed, TRAIL_MS) : target;
        if (next !== shown) pose((shown = next));
        return shown !== target;
      },
    });
    return part.remove;
  }, []);

  return (
    <div
      ref={rootRef}
      data-luxury-laptop-3d
      aria-hidden="true"
      className="pointer-events-none mx-auto w-full max-w-[740px] select-none"
      style={{ perspective: "1350px" }}
    >
      {/* Swiveling & pitching Midnight Obsidian anodized aluminum chassis */}
      <div
        ref={chassisRef}
        data-laptop-chassis=""
        className="relative mx-auto w-full will-change-transform"
        style={{
          transform: "rotateX(8deg) rotateY(-14deg)",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Hinged 3D Lid */}
        <div
          ref={lidRef}
          data-laptop-lid=""
          className="relative mx-auto aspect-[16/10] w-[90%] origin-bottom rounded-t-[18px] rounded-b-[5px] border border-[#444A68] bg-gradient-to-br from-[#2F354F] via-[#1C2032] to-[#111422] p-[8px] shadow-[0_24px_56px_-24px_rgba(14,15,45,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] will-change-transform sm:rounded-t-[24px] sm:p-[11px]"
          style={{ transform: "rotateX(0deg)" }}
        >
          {/* Dark OLED screen with CSS-only zero-JS live coding animation */}
          <div className="relative isolate flex h-full w-full flex-col justify-between overflow-hidden rounded-[11px] bg-[#0D1021] p-4 sm:rounded-[14px] sm:p-6">
            <div className="relative z-10 flex h-full w-full flex-col justify-between">
              <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-2">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#FF5F56]" />
                  <span className="h-2 w-2 rounded-full bg-[#FFBD2E]" />
                  <span className="h-2 w-2 rounded-full bg-[#27C93F]" />
                </div>
                <span className="font-mono text-[10px] font-medium tracking-wide text-[#BABCD9] sm:text-[11px]">
                  medini-booking.service.ts
                </span>
              </div>

              <div className="relative z-10 my-auto space-y-1.5 py-2 font-mono text-[10px] leading-[1.6] sm:text-[12.5px]">
                <div data-code-line="1" className="relative overflow-hidden whitespace-nowrap text-[#7D859F]">
                  {"// Multi-branch WhatsApp slot reservation"}
                  <Cover />
                </div>
                <div data-code-line="2" className="relative overflow-hidden whitespace-nowrap text-[#E2E8F0]">
                  <span className="text-[#9AA5FF]">export async function </span>
                  <span className="text-[#38BDF8]">reserveSlot</span>(branchId:{" "}
                  <span className="text-[#9AA5FF]">string</span>) {"{"}
                  <Cover />
                </div>
                <div data-code-line="3" className="relative overflow-hidden whitespace-nowrap text-[#E2E8F0]">
                  {"  "}
                  <span className="text-[#9AA5FF]">const</span> lock ={" "}
                  <span className="text-[#9AA5FF]">await</span> redis.
                  <span className="text-[#38BDF8]">acquire</span>(branchId,{" "}
                  <span className="text-[#FDA220]">3000</span>);
                  <Cover />
                </div>
                <div data-code-line="4" className="relative overflow-hidden whitespace-nowrap text-[#E2E8F0]">
                  {"  "}
                  <span className="text-[#9AA5FF]">if</span> (!lock){" "}
                  <span className="text-[#9AA5FF]">return</span> {"{ status: "}
                  <span className="text-[#57F287]">&apos;slot_taken&apos;</span>
                  {" };"}
                  <Cover />
                </div>
                <div data-code-line="5" className="relative overflow-hidden whitespace-nowrap text-[#E2E8F0]">
                  {"  "}
                  <span className="text-[#9AA5FF]">return</span> db.
                  <span className="text-[#38BDF8]">commitAppointment</span>
                  {"({ isolated: "}
                  <span className="text-[#FDA220]">true</span>
                  {" });"}
                  <span
                    data-code-cursor=""
                    className="ml-1 inline-block h-[1.1em] w-[6px] translate-y-[2px] rounded-[1px] bg-[#5865F2]"
                  />
                  <Cover />
                </div>
                <div data-code-line="6" className="relative overflow-hidden whitespace-nowrap text-[#E2E8F0]">
                  {"}"}
                  <Cover />
                </div>
              </div>

              <div className="relative z-10 flex items-center justify-between rounded-lg border border-[#57F287]/25 bg-[#1B1F30]/90 px-3 py-1.5 font-mono text-[10px] text-[#57F287] sm:text-[11px]">
                <span>✓ 10,000+ automated tests passed</span>
              </div>
            </div>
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

        {/* Machined Anodized Obsidian Aluminum Base Deck */}
        <div className="relative mx-auto h-[16px] w-full rounded-b-[14px] rounded-t-[3px] border-t border-[#4B5272] bg-gradient-to-b from-[#303650] via-[#1C2032] to-[#111421] shadow-[0_22px_36px_-14px_rgba(14,15,45,0.52)] sm:h-[22px]">
          <div className="mx-auto h-[5px] w-[72px] rounded-b-md bg-[#111421] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:w-[96px]" />
          <div className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#5865F2]/75 to-transparent" />
        </div>
      </div>
    </div>
  );
}
