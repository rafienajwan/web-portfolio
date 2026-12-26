/* When the laptop shuts and opens. Only arithmetic: LuxuryLaptop3D.tsx does the moving. All in px of page scroll. */

/** Height of the fixed header, which hides the laptop as it leaves. */
const HEADER = 72;
/** This much of the open laptop is in view when it starts to shut. */
const SEEN_TO_SHUT = 0.45;
/** Never sooner than this: the laptop stands open at the top, and by then the speed of the scroll is known. */
const FIRST = 64;
/** A finger that trembles does not count as a change of direction. */
const TREMBLE = 40;
/** From shut to reaching the header: this many px of scroll in which the visitor sees it shut. */
const HOLD = 210;

const SLOWEST_MS = 950;
const FASTEST_MS = 380;

interface Place {
  /** Top of the open laptop on the page, and its height. */
  top: number;
  height: number;
  /** How far below that the shut laptop begins. */
  shutTop: number;
  /** Height of the window with Safari's toolbar shown. */
  window: number;
}

export interface TurnPoints {
  /** On the way down the laptop starts to shut here, low in the window. */
  shut: number;
  /** On the way up it starts to open here, once all of it is below the header. */
  open: number;
  /** Down here it should be shut: a little later it reaches the header. */
  shutBy: number;
}

export function turnPoints({ top, height, shutTop, window }: Place): TurnPoints {
  const shut = Math.max(FIRST, top + height * SEEN_TO_SHUT - window);
  const open = Math.max(shut + 60, top - HEADER);
  return { shut, open, shutBy: Math.max(shut + 60, top + shutTop - HEADER - HOLD) };
}

/**
 * Follows the page scroll and answers whether the laptop should be shut.
 * Down shuts it and up opens it, each at its own point, so it never flips back and forth at one of them.
 */
export function watchTurn({ shut, open }: TurnPoints, scroll: number, isShut = scroll >= shut) {
  let down = true;
  let turned = scroll;

  return (now: number) => {
    // `turned` is the furthest point in the present direction. Going back far enough from it is a new direction.
    if (down ? now > turned : now < turned) turned = now;
    if (Math.abs(now - turned) > TREMBLE) {
      down = !down;
      turned = now;
    }
    if (now <= 2) isShut = false;
    else if (down && now >= shut) isShut = true;
    else if (!down && now <= open) isShut = false;
    return isShut;
  };
}

/** A visitor who scrolls fast sees a quick turn, so that it still ends in view. `speed` in px per ms. */
export function turnTime(toShut: boolean, { shut, open, shutBy }: TurnPoints, speed: number) {
  const way = toShut ? shutBy - shut : open - shut;
  return Math.min(SLOWEST_MS, Math.max(FASTEST_MS, speed > 0 ? way / speed : SLOWEST_MS));
}

/** With a mouse or trackpad the turn stays tied to the scroll. It ends well before the shut laptop leaves. */
export const tiedRange = ({ top, shutTop }: Pick<Place, "top" | "shutTop">) => Math.max(160, (top + shutTop - HEADER) * 0.64);
