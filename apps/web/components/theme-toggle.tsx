'use client';

import { Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { isDarkTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';

/**
 * One click switches between light and dark; from the dark grey theme it goes to light. Until
 * the user clicks, the theme is the system's; every theme is in the left panel of the map (§6.1).
 */
export function ThemeToggle({
  className,
  iconClassName,
}: {
  className?: string;
  iconClassName?: string;
}) {
  const t = useTranslations('theme');
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t('switch')}
      onClick={() => setTheme(isDarkTheme(resolvedTheme) ? 'light' : 'dark')}
      className={className}
    >
      {/* Both icons are rendered and CSS shows the right one, so the server needs no theme. */}
      <Sun className={cn('size-5 dark:hidden', iconClassName)} />
      <Moon className={cn('hidden size-5 dark:block', iconClassName)} />
    </Button>
  );
}
