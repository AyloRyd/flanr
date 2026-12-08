/**
 * The look of the buttons over the map: opaque in both themes and framed as the panels are. The
 * background reaches under the border, as in the panels, so that the see-through border does not
 * let the map show through as a bright ring. A little larger on wide screens, with rounded corners.
 */
export const mapButtonClass =
  'size-10 rounded-xl bg-background bg-clip-border shadow-md sm:size-11 dark:border-border dark:bg-background dark:hover:bg-muted dark:aria-expanded:bg-muted';

/** The frame of a group of map buttons, as one block with shared corners, a little smaller than the single map buttons. */
export const mapButtonGroupClass =
  'flex w-9 flex-col divide-y overflow-hidden rounded-xl border bg-background shadow-md sm:w-10';
