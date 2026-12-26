import { laptopPose, type LaptopPose } from "./laptopPose";

/** A full turn. A shorter way back takes less, but never less than a good third. */
const TURN_MS = 1100;
const SHORTEST = 0.38;
/** Points along a turn that are handed to the browser. */
const SAMPLES = 28;

/** Where in the window the laptop's middle starts the turn, measured from the bottom. */
const LINE = "30%";

type Look = Record<string, string>;

interface Turn {
  /** Tells where the laptop is on the page. Must not turn with it. */
  mark: Element;
  /** Every layer that moves, and how it looks in a pose. Only transform and opacity. */
  layers: () => { node: HTMLElement; look: (pose: LaptopPose) => Look }[];
  /** Called once when the laptop leaves its open rest, and once when it is back there. */
  onLeave: () => void;
  onOpen: () => void;
}

/**
 * Turns the laptop by itself: shut when the visitor scrolls past it, open when they come back.
 *
 * The whole turn is handed to the browser as finished animations, so no script runs per frame and
 * the page scroll has no part in it. A change of direction starts from where the laptop stands.
 */
export function timedTurn({ mark, layers, onLeave, onOpen }: Turn) {
  let goal: 0 | 1 = 0;
  let known = false;
  let open = true;
  let run: { from: number; to: number; soft: boolean; parts: Animation[] } | null = null;

  /** Out of rest the poses start softly by themselves. Halfway, the way back gathers speed first. */
  const along = (from: number, to: number, soft: boolean, t: number) => from + (to - from) * (soft ? t * t * (2 - t) : t);

  const standing = () => {
    if (!run) return goal;
    return along(run.from, run.to, run.soft, run.parts[0].effect?.getComputedTiming().progress ?? 1);
  };

  const leave = () => {
    if (!open) return;
    open = false;
    onLeave();
  };

  const turnTo = (to: 0 | 1) => {
    if (to === goal) return;
    const from = standing();
    goal = to;
    leave();
    run?.parts.forEach((part) => part.cancel());

    const soft = from !== 0 && from !== 1;
    const poses = Array.from({ length: SAMPLES + 1 }, (_, step) => laptopPose(along(from, to, soft, step / SAMPLES)));
    const duration = TURN_MS * Math.max(SHORTEST, Math.abs(to - from));
    const parts = layers().map(({ node, look }) => {
      Object.assign(node.style, look(poses[SAMPLES]));
      return node.animate(poses.map(look), { duration });
    });
    parts[0].onfinish = () => {
      run = null;
      if (to === 1) return;
      open = true;
      onOpen();
    };
    run = { from, to, soft, parts };
  };

  /** On arrival, for instance after a reload further down, the laptop simply stands as it should. */
  const standAt = (to: 0 | 1) => {
    goal = to;
    if (to === 1) leave();
    layers().forEach(({ node, look }) => Object.assign(node.style, look(laptopPose(to))));
  };

  // The mark has some height: shut once all of it is past the line, open once all of it is back.
  // So a finger that trembles at the line does not make the laptop flap.
  const line = new IntersectionObserver(
    ([{ intersectionRatio }]) => {
      const to = intersectionRatio > 0.98 ? 1 : intersectionRatio < 0.02 ? 0 : null;
      if (to === null) return;
      if (known) turnTo(to);
      else standAt(to);
      known = true;
    },
    { rootMargin: `100000px 0px -${LINE} 0px`, threshold: [0, 0.02, 0.98, 1] },
  );
  line.observe(mark);

  return () => {
    line.disconnect();
    run?.parts.forEach((part) => part.cancel());
  };
}
