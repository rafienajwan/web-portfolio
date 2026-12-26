/* The laptop's turn, from 0 (open) to 1 (closed and pushed down). Only arithmetic. */

const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

export interface LaptopPose {
  /** Transform of the whole laptop. */
  body: string;
  /** Angle of the lid on its hinge, in degrees. */
  lid: number;
  /** How much the screen is dimmed. */
  shade: number;
}

/**
 * 0% -> 65%: 3/4 swivel and a banking turn while the lid folds shut (0deg -> -88deg)
 * 46% -> 100%: the closed laptop pitches flat (8deg -> 60deg) and pushes down
 */
export function laptopPose(p: number): LaptopPose {
  const close = smoothstep(0, 0.65, p);
  const push = smoothstep(0.46, 1, p);
  const swivel = Math.sin(close * Math.PI);
  return {
    body: `translate3d(0px, ${(push * 46).toFixed(1)}px, 0px) scale(${(1 - push * 0.14).toFixed(4)}) rotateX(${(8 + push * 52).toFixed(2)}deg) rotateY(${(-14 + swivel * 26).toFixed(2)}deg) rotateZ(${(swivel * -3.5).toFixed(2)}deg)`,
    lid: -(close * 88),
    shade: Math.min(0.92, close * 1.25),
  };
}
