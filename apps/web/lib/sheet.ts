/**
 * The rules of the city panel as a sheet on phones (FR-MAP-004): the user drags it up and down,
 * and from 90% of the screen it fills the screen.
 */

/** The share of the screen height from which a dragged sheet fills the screen. */
export const expandAt = 0.9;

/** An upward speed, in CSS pixels per millisecond, at which letting go expands the sheet too. */
export const flickSpeed = 0.8;

/** The lowest height a dragged sheet keeps, in CSS pixels, so that it never disappears. */
export const minSheetHeight = 120;

/** The height of the sheet while the finger is at `y`, having started at `startY`. */
export function draggedHeight(
  startHeight: number,
  startY: number,
  y: number,
  viewportHeight: number,
): number {
  return Math.min(viewportHeight, Math.max(minSheetHeight, startHeight + startY - y));
}

/** Whether the sheet is high enough to expand on its own. */
export function reachesExpand(height: number, viewportHeight: number): boolean {
  return height >= viewportHeight * expandAt;
}

/** Whether a move was a quick flick upwards; a flick down is a negative `movedUp`. */
export function isFlickUp(movedUp: number, milliseconds: number): boolean {
  return milliseconds > 0 && movedUp > 0 && movedUp / milliseconds >= flickSpeed;
}
