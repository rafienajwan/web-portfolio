/**
 * The nine characters, each an object from Anjas's own projects, and the layers of their pictures from back to front.
 * A layer is what moves as one. scripts/figures.mjs models them, `npm run render` takes the pictures: all layers of a
 * character lie side by side in one file.
 */
export const FIGURES = {
  laptop: ["legs", "lid", "eyes", "base"],
  parcel: ["legs", "box", "cross", "left", "right", "eyes"],
  container: ["legs", "box", "eyes", "pulse"],
  bowl: ["legs", "leaf", "carrot", "bowl", "eyes"],
  sprout: ["legs", "pot", "plant", "eyes"],
  booking: ["legs", "book", "eyes", "tick", "tock"],
  letter: ["legs", "back", "paper", "eyes", "front"],
  medal: ["legs", "medal", "eyes"],
  decoy: ["legs", "body", "head", "eyes"],
} as const;

export type FigureName = keyof typeof FIGURES;

/** The pictures show the drawing field of 96 units with this much more on every side. */
export const FIGURE_EDGE = 8;
