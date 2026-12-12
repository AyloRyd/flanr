'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

const tabClass = 'relative -mb-px border-b-2 px-1 pb-2.5 text-sm font-medium transition-colors';

/** The tabs of a profile (§6.1). Only the statistics are built; the others are marked as coming. */
export function ProfileTabs({ username }: { username: string }) {
  const t = useTranslations('profile');
  const pathname = usePathname();
  const statistics = `/users/${encodeURIComponent(username)}/statistics`;
  const active = pathname === statistics;

  return (
    <nav aria-label={t('tabs')} className="flex gap-6 border-b">
      <Link
        href={statistics}
        aria-current={active ? 'page' : undefined}
        className={cn(
          tabClass,
          active
            ? 'border-primary text-foreground'
            : 'border-transparent text-muted-foreground hover:text-foreground',
        )}
      >
        {t('statistics')}
      </Link>
      {(['map', 'lists'] as const).map((tab) => (
        <span
          key={tab}
          aria-disabled
          className={cn(tabClass, 'cursor-default border-transparent text-muted-foreground/60')}
        >
          {t(tab)}
          <span className="ml-1.5 align-middle text-[0.6875rem] font-normal">{t('soon')}</span>
        </span>
      ))}
    </nav>
  );
}
