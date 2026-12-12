/** The interface's themes the user can pick; "system" follows the device's light or dark. */
export const themeChoices = ['light', 'dark', 'dim', 'system'] as const;
export type ThemeChoice = (typeof themeChoices)[number];

/** The themes next-themes sets as a class on <html>: "dim" is the dark grey one. */
export const themeClasses = ['light', 'dark', 'dim'];

/** Whether the theme in effect is one of the dark ones, the dark grey included. */
export function isDarkTheme(resolvedTheme: string | undefined): boolean {
  return resolvedTheme === 'dark' || resolvedTheme === 'dim';
}
