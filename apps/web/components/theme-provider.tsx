'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';
import type { ComponentProps } from 'react';
import { themeClasses } from '@/lib/theme';

/**
 * The theme as a class on <html>; follows the system until the user picks one. next-themes
 * knows the colour scheme of light and dark only, so globals.css sets it for every theme.
 */
export function ThemeProvider(props: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      themes={themeClasses}
      defaultTheme="system"
      enableSystem
      enableColorScheme={false}
      disableTransitionOnChange
      {...props}
    />
  );
}
