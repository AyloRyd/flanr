'use client';

import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { Segmented } from '@/components/ui/segmented';
import { cn } from '@/lib/utils';

const themes = ['light', 'dark', 'system'] as const;
type Theme = (typeof themes)[number];

/** The theme as three buttons side by side under a label, for panels and screens (§6.1). */
export function ThemeSwitch({ className }: { className?: string }) {
  const t = useTranslations('theme');
  const { theme, setTheme } = useTheme();

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <p className="text-sm font-medium text-muted-foreground">{t('label')}</p>
      <Segmented
        label={t('label')}
        options={themes}
        value={(theme ?? 'system') as Theme}
        onChange={setTheme}
        optionLabel={(option) => t(option)}
        className="text-sm"
      />
    </div>
  );
}
