/* The laptop's way from open (0) to shut (1). Only arithmetic. */

const smoothstep = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Heights in px. Lid and base stand on top of each other and turn around the middle of both. */
export interface LaptopSize {
  lid: number;
  base: number;
  /** How far below its open place the shut laptop comes to lie. */
  drop: number;
}

export interface LaptopPose {
  /** One transform per flat layer. They share the turn of the whole laptop, so no 3D has to be nested. */
  base: string;
  deck: string;
  screen: string;
  cover: string;
  /** The view is above the base, so its keyboard shows. */
  above: boolean;
  /** The lid is past edge-on: its cover faces the visitor, its screen does not. */
  away: boolean;
  /** How much the screen is dimmed. */
  shade: number;
}

/** The angle between lid and base: 0 stands open, 90 lies shut. */
export const lidAngle = (p: number) => 89.6 * smoothstep(0.04, 0.82, p);

const PERSPECTIVE = 1350;
const PITCH_SHUT = -38;

/** Top and bottom of the shut laptop, in px from the top of the place where the open one stands. */
export function shutSpan({ lid, base, drop }: LaptopSize) {
  const angle = (PITCH_SHUT * Math.PI) / 180;
  const place = (y: number, z: number) => {
    const depth = 0.84 * (y * Math.sin(angle) + z * Math.cos(angle));
    const height = drop - lid * 0.58 + 0.84 * (y * Math.cos(angle) - z * Math.sin(angle));
    return (lid + base) / 2 + (height * PERSPECTIVE) / (PERSPECTIVE - depth);
  };
  const hinge = (lid - base) / 2;
  return { top: place(hinge, 0), bottom: place(hinge + base, lid) };
}

/**
 * The laptop swings round while its lid folds down, and the view rises from just below the screen to above the lid.
 * It ends as a shut laptop seen from the front and above: the cover on top, the edge of the base in front.
 */
export function laptopPose(p: number, { lid, base, drop }: LaptopSize): LaptopPose {
  const angle = lidAngle(p);
  const swing = Math.sin((angle / 89.6) * Math.PI);
  const rise = smoothstep(0.06, 0.94, p);
  const settle = smoothstep(0.3, 1, p);

  const pitch = 8 + (PITCH_SHUT - 8) * rise;
  const yaw = -14 * (1 - settle) + 15 * swing;
  const roll = -3 * swing;
  // The front of the base comes closer, so everything shrinks a little and never gets wider than at rest.
  const forward = smoothstep(0, 0.32, p);
  const scale = 1 - 0.16 * forward;
  // Seen from above the laptop lies in front of its hinge, so it moves up to stay where it was.
  const lift = rise * (drop - lid * 0.58);

  const whole = `translate3d(0px, ${lift.toFixed(1)}px, 0px) scale(${scale.toFixed(4)}) rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg) rotateZ(${roll.toFixed(2)}deg)`;
  const hinge = ((lid - base) / 2).toFixed(1);
  // Open, the lid is narrower than the base. Shut, it covers it.
  const wide = (1 + 0.09 * smoothstep(0.35, 0.85, p)).toFixed(4);
  const folded = (degrees: number, side: 0 | 180, width = wide) =>
    `${whole} translateY(${hinge}px) rotateX(${(-degrees).toFixed(2)}deg) translateY(-${hinge}px) rotateY(${side}deg) scaleX(${width})`;

  return {
    // The front edge slides from below the hinge to the front of the deck while the view is still level.
    base: `${whole} translateZ(${(lid * forward).toFixed(1)}px)`,
    deck: folded(90, 180, "1"),
    screen: folded(angle, 0),
    cover: folded(angle, 180),
    above: pitch < 0,
    away: pitch - angle < -90,
    shade: Math.min(0.92, (angle / 89.6) * 1.25),
  };
}
