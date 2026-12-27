/* When the laptop shuts and opens, and how fast. Only arithmetic: LuxuryLaptop3D.tsx does the moving. */

/** The numbers to change if the laptop feels too quick, or starts too early or too late. */
export const LAPTOP_TURN = {
  /** From the first movement to fully shut, in ms. `quick` is for a visitor who is scrolling past. */
  shutMs: { calm: 1800, quick: 1200 },
  openMs: { calm: 1200, quick: 800 },
  /** It starts to shut this many px of scroll before the shut laptop would reach the header. Fewer px start it later. */
  shutBeforeHeader: 360,
  /** But never before the page has scrolled this far, so it stands open for a while at the top. */
  shutAfter: 120,
};

/** Height of the fixed header, which hides the laptop as it leaves. */
const HEADER = 72;
/** A finger that trembles does not count as a change of direction. */
const TREMBLE = 40;

/** All in px of page scroll. */
export interface TurnPoints {
  /** On the way down the laptop starts to shut here. */
  shut: number;
  /** On the way up it starts to open here, once all of it is below the header. */
  open: number;
  /** Down here the shut laptop reaches the header. */
  leaves: number;
}

/** `top` is where the open laptop begins on the page, and `shutTop` how far below that the shut one does. */
export function turnPoints({ top, shutTop }: { top: number; shutTop: number }): TurnPoints {
  const leaves = top + shutTop - HEADER;
  const shut = Math.max(LAPTOP_TURN.shutAfter, leaves - LAPTOP_TURN.shutBeforeHeader);
  return { shut, open: Math.max(shut + TREMBLE, top - HEADER), leaves };
}

/**
 * Follows the page scroll and answers whether the laptop should be shut.
 * Down shuts it and up opens it, each at its own point, so it never flips back and forth at one of them.
 */
export function watchTurn({ shut, open }: Pick<TurnPoints, "shut" | "open">, scroll: number, isShut = scroll >= shut) {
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

/** As calm as the visitor's own pace allows, so that the turn still ends in view. `speed` in px per ms. */
export function turnTime(toShut: boolean, { shut, open, leaves }: TurnPoints, speed: number) {
  const { calm, quick } = toShut ? LAPTOP_TURN.shutMs : LAPTOP_TURN.openMs;
  const way = toShut ? leaves - shut : open;
  return Math.min(calm, Math.max(quick, speed > 0 ? way / speed : calm));
}
