/** A touch point, in CSS pixels, as touch events give them. */
export interface TouchPoint {
  x: number;
  y: number;
}

/** How far a finger has to move up to count as a swipe up, in CSS pixels. */
export const swipeDistance = 60;

/**
 * Whether a touch from `start` to `end` was a swipe up: far enough, and more up than sideways,
 * so that a sideways drag or a tap does not count.
 */
export function isSwipeUp(start: TouchPoint, end: TouchPoint): boolean {
  const up = start.y - end.y;
  return up >= swipeDistance && up > 2 * Math.abs(end.x - start.x);
}
