/* Where the project cards lie in their deck. Only arithmetic: globals.css draws the places, useGallery.ts moves the cards. */

export type Place = "front" | "next" | "previous" | "far";

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** The shortest way round: with four cards, 3 places ahead is 1 place back. */
export const wrap = (offset: number, count: number) => offset - count * Math.ceil(offset / count - 0.5);

/** The front card lies on top, its two neighbours peek out behind it, every other card is out of sight. */
export function placeOf(index: number, front: number, count: number): Place {
  const offset = wrap(index - front, count);
  return offset === 0 ? "front" : offset === 1 ? "next" : offset === -1 ? "previous" : "far";
}

/**
 * A card that leaves the front slips behind the others, and one that changes sides passes behind the front card.
 * Both fade out halfway, so nobody sees them change layers.
 */
export const slipsBehind = (from: Place, to: Place) =>
  from !== to && (from === "front" || (from !== "far" && (to === "next" || to === "previous")));
