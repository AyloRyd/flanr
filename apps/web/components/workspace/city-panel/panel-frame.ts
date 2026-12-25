/**
 * The place, size and look of the city panel, for the panel and for its frame while the city
 * loads. On phones it runs to the bottom edge of the screen, under the navigation bar of the
 * Android app, and full it runs under the status bar too, its content clear of both.
 */
export const panelFrameClass =
  'absolute inset-x-0 -bottom-(--inset-bottom) z-30 max-h-[50svh] rounded-t-2xl border bg-background pb-(--inset-bottom) shadow-lg data-expanded:pt-(--inset-top) sm:inset-x-auto sm:top-3 sm:right-3 sm:bottom-3 sm:max-h-none sm:w-[26rem] sm:rounded-2xl sm:pb-0';
