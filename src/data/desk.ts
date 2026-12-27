import type { ObjectName } from "@/lib/shapes";

/** How the objects of the opening stand. Both the pictures that are there at once and the 3D scene that follows read this. */
interface Stand {
  /** Across from -1 to 1, then tenths of the window up from its middle, then towards the visitor. */
  at: [number, number, number];
  size: number;
}

interface DeskObject {
  wide: Stand;
  tall: Stand;
  turn: [number, number, number];
  /** The middle of the model, which it turns around and which is the middle of its picture. */
  middle: [number, number, number];
  /** How much of the world its square picture shows at size 1. `npm run render` says when it is too tight. */
  frame: number;
}

/** From the camera to the middle of the scene, in the same tenths. */
export const DISTANCE = 20;

/**
 * Untidy, but in balance. Every object has its own angle and size, and both halves of the window weigh the same: the two
 * heavy ones, backpack and laptop, stand on either side, and the small ones make up the difference. Weight is the area an
 * object covers. None is cut off.
 */
export const DESK: Record<ObjectName, DeskObject> = {
  laptop: {
    wide: { at: [0.51, 1.5, 1], size: 1.5 },
    tall: { at: [0.2, -0.45, 1], size: 0.84 },
    turn: [0.33, -0.16, 0.05],
    middle: [0, 0.8, 0],
    frame: 4,
  },
  backpack: {
    wide: { at: [-0.615, 0.85, 0], size: 0.84 },
    tall: { at: [-0.42, 2.2, 0], size: 0.42 },
    turn: [0.1, 0.4, 0.16],
    middle: [0, 2.4, 0],
    frame: 6.4,
  },
  headphones: {
    wide: { at: [-0.095, 1.75, 0.4], size: 1.1 },
    tall: { at: [0.46, 2.75, 0], size: 0.72 },
    turn: [0.16, 0.55, 0.24],
    middle: [0, -0.12, 0],
    frame: 3.4,
  },
  cable: {
    wide: { at: [0.785, -2.3, 0], size: 1.06 },
    tall: { at: [0.42, 1.2, 0], size: 0.6 },
    turn: [0.82, -0.1, 0.5],
    middle: [0, 0, 0.3],
    frame: 3.6,
  },
  keyboard: {
    wide: { at: [-0.33, -2.3, 1], size: 1.06 },
    tall: { at: [-0.4, -2.55, 0.8], size: 0.62 },
    turn: [1, 0.12, -0.2],
    middle: [0, -0.1, 0],
    frame: 3.8,
  },
  mouse: {
    wide: { at: [0.12, -1.25, 1], size: 1.35 },
    tall: { at: [-0.68, 0.35, 0.8], size: 0.66 },
    turn: [0.84, 0.58, -0.5],
    middle: [0, 0.22, 0],
    frame: 2,
  },
  hub: {
    wide: { at: [0.4, -3, 1], size: 1.08 },
    tall: { at: [0.5, -2.6, 0.8], size: 0.54 },
    turn: [0.72, 0.5, -0.3],
    middle: [0.25, 0, 0.2],
    frame: 3.6,
  },
  drive: {
    wide: { at: [-0.79, -3, 0.2], size: 1 },
    tall: { at: [0.02, -3.5, 0], size: 0.48 },
    turn: [-0.06, 0.24, 0.34],
    middle: [0.2, 0, 0],
    frame: 3,
  },
};

export const DESK_OBJECTS = Object.keys(DESK) as ObjectName[];

/** The picture of an object, on a light and on a dark page. */
export const pictureOf = (name: string, theme: "light" | "dark") => `/assets/desk/${name}-${theme}.webp`;
