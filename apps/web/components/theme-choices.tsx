'use client';

import { Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import { type ThemeChoice, themeChoices } from '@/lib/theme';
import { cn } from '@/lib/utils';

/** What each theme looks like, drawn with fixed colours so every one shows in any theme. */
const previews: Record<ThemeChoice, string> = {
  light: 'bg-white',
  dark: 'bg-black',
  dim: 'bg-[oklch(0.27_0_0)]',
  // Light at the top left and dark at the bottom right, as the device may be either. The
  // picture starts under the border, or it repeats there as thin light lines at the edges.
  system: 'bg-[linear-gradient(135deg,white_50%,black_50%)] bg-origin-border',
};

/** Every theme of the interface from light to dark, each with a small picture of it (§6.1). */
export function ThemeChoices({ large = false }: { large?: boolean }) {
  const t = useTranslations('theme');
  const { theme, setTheme } = useTheme();
  const current = theme ?? 'system';

  return (
    <RadioGroupPrimitive.Root
      aria-label={t('label')}
      value={current}
      onValueChange={setTheme}
      className="flex flex-col gap-1"
    >
      {themeChoices.map((choice) => (
        <RadioGroupPrimitive.Item
          key={choice}
          value={choice}
          className={cn(
            'flex items-center gap-3 rounded-lg border border-transparent text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:border-border data-[state=checked]:bg-muted/60',
            large ? 'gap-4 px-3 py-3' : 'px-2.5 py-2',
          )}
        >
          <span
            aria-hidden
            className={cn(
              'shrink-0 rounded-md border border-foreground/15 shadow-xs',
              large ? 'size-10' : 'size-8',
              previews[choice],
            )}
          />
          <span className="min-w-0 flex-1">
            <span className={cn('block font-medium', large ? 'text-base' : 'text-sm')}>
              {t(choice)}
            </span>
            <span className={cn('block text-muted-foreground', large ? 'text-sm' : 'text-xs')}>
              {t(`${choice}Hint`)}
            </span>
          </span>
          <RadioGroupPrimitive.Indicator>
            <Check aria-hidden className={cn('text-primary', large ? 'size-5' : 'size-4')} />
          </RadioGroupPrimitive.Indicator>
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}
