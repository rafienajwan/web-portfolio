type Bar = Pick<Animation, "play" | "pause" | "cancel" | "onfinish">;

/**
 * The wait before the next project. There is no clock beside the filling bar: the bar is the clock,
 * so what the visitor sees and what happens can never differ.
 *
 * `fill` starts a new bar from empty. Any number of reasons can hold it. It stands still while there is one
 * and goes on from the same place when the last one is gone.
 */
export function createCountdown(fill: () => Bar, onDone: () => void) {
  const holds = new Set<string>();
  let bar: Bar | null = null;

  return {
    hold(reason: string, on: boolean) {
      if (holds.has(reason) === on) return;
      if (on) holds.add(reason);
      else holds.delete(reason);
      if (holds.size) bar?.pause();
      else bar?.play();
    },
    /** From empty, for the card that is in front now. */
    restart() {
      bar?.cancel();
      bar = fill();
      bar.onfinish = onDone;
      if (holds.size) bar.pause();
    },
    stop() {
      bar?.cancel();
      bar = null;
    },
  };
}
