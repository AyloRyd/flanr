/**
 * The rules of the city panel as a sheet on phones (FR-MAP-004): the user drags it up and down,
 * and from 90% of the screen it expands to the full city page.
 */

/** The share of the screen height from which a dragged sheet expands to the full page. */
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

/** Whether letting go after this move expands the sheet: a quick flick upwards. */
export function isFlickUp(movedUp: number, milliseconds: number): boolean {
  return milliseconds > 0 && movedUp > 0 && movedUp / milliseconds >= flickSpeed;
}
