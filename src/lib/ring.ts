/* Where the project cards stand on their ring. Only arithmetic: useGallery.ts does the moving. */

/* The held scroll is divided into rests, where one card stays in front, and eased moves between them. */
const EDGE_REST = 0.07;
const REST = 0.14;
/** Even a resting card keeps a little of the scroll, so the page never feels stuck. */
const DRIFT = 0.1;

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** The shortest way round the ring: with four cards, 3 places ahead is 1 place back. */
export const wrap = (offset: number, count: number) => offset - count * Math.ceil(offset / count - 0.5);

/** Which card is in front (0, 1, 2...) after `progress` (0 to 1) of the held scroll. */
export function positionAt(progress: number, count: number) {
  const last = count - 1;
  const move = (1 - 2 * EDGE_REST - (count - 2) * REST) / last;
  let stepped = last;
  let from = EDGE_REST;
  for (let index = 0; index < last; index++) {
    if (progress < from + move) {
      const t = clamp((progress - from) / move, 0, 1);
      stepped = index + t * t * (3 - 2 * t);
      break;
    }
    from += move + REST;
  }
  return stepped * (1 - DRIFT) + progress * last * DRIFT;
}

/**
 * How a card looks `offset` places away from the front: 0 is in front, 1 is the next one, -1 the last one.
 * Cards fade out before they reach the far side of the ring, where they change sides unseen.
 */
export function cardFrame(offset: number, held: boolean) {
  const side = clamp(offset, -1, 1);
  const away = Math.abs(side);
  const far = clamp((Math.abs(offset) - 1) / 0.75, 0, 1);
  return {
    transform: held
      ? `perspective(1400px) translate3d(${(offset * 110).toFixed(3)}%, 0px, ${(-140 * away).toFixed(2)}px) rotateY(${(-14 * side).toFixed(3)}deg)`
      : `translate3d(${(offset * 101.7).toFixed(3)}%, 0px, 0px) perspective(1100px) translate3d(${(-6 * side).toFixed(3)}%, 0px, ${(-70 * away).toFixed(2)}px) rotateY(${(-10 * side).toFixed(3)}deg)`,
    opacity: ((1 - 0.4 * away) * (1 - far)).toFixed(3),
  };
}

/**
 * A critically damped spring: speed builds up and dies away without a kick or an overshoot.
 * Returns where it stands `ms` later and how fast it then moves.
 */
export function spring(from: number, speed: number, to: number, pace: number, ms: number) {
  const stiffness = 2 / pace;
  const gap = from - to;
  const push = speed + stiffness * gap;
  const fade = Math.exp(-stiffness * ms);
  return { position: to + (gap + push * ms) * fade, speed: (speed - stiffness * push * ms) * fade };
}

/**
 * The way of card `index` while the ring turns from `from` to `to`, for one eased animation.
 * Between two whole places every card moves in a straight line, so its two ends are all the browser needs.
 */
export function glidePath(index: number, from: number, to: number, count: number, held: boolean) {
  const way = to - from;
  const stops = [from];
  for (let next = way > 0 ? Math.floor(from) + 1 : Math.ceil(from) - 1; (to - next) * way > 0; next += Math.sign(way)) {
    stops.push(next);
  }
  stops.push(to);
  return stops.slice(1).flatMap((end, order) => {
    const begin = stops[order];
    const middle = (begin + end) / 2;
    // Which side of the ring the card is on is settled once per stretch, so it never crosses the front.
    const offset = wrap(index - middle, count);
    return [begin, end].map((stop) => ({ offset: (stop - from) / way, ...cardFrame(offset + middle - stop, held) }));
  });
}
