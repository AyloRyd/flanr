'use client';

import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { createContext, useContext, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Whether the navigation fills a phone's screen, where its rows are larger for a finger than in
 * the left panel of wide screens.
 */
export const LargeNavContext = createContext(false);

export function useLargeNav(): boolean {
  return useContext(LargeNavContext);
}

/** The classes of a row of the navigation, at the size of the panel or of the phone's screen. */
export function navRowClass(large: boolean): string {
  return cn(
    'flex w-full items-center rounded-lg text-left transition-colors',
    large ? 'min-h-12 gap-4 px-3 py-2.5 text-base' : 'gap-3 px-2.5 py-2 text-sm',
  );
}

/** The classes of a row's icon. */
export function navIconClass(large: boolean): string {
  return cn('shrink-0 text-muted-foreground', large ? 'size-5.5' : 'size-4.5');
}

interface NavItemProps {
  icon: LucideIcon;
  label: string;
  /** A count or a value at the right end of the row. */
  value?: ReactNode;
  href?: string;
  onClick?: () => void;
  /** For what Flanr does not have yet: shown inactive, marked as coming. */
  soon?: boolean;
  className?: string | undefined;
}

/** A row of the left panel's navigation: a page, a view inside the panel, or what is coming. */
export function NavItem({
  icon: Icon,
  label,
  value,
  href,
  onClick,
  soon = false,
  className,
}: NavItemProps) {
  const large = useLargeNav();
  const rowClass = navRowClass(large);
  const content = (
    <>
      <Icon aria-hidden className={navIconClass(large)} />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {soon ? <SoonBadge /> : value}
    </>
  );

  if (soon) {
    return (
      <div aria-disabled className={cn(rowClass, 'cursor-default opacity-55', className)}>
        {content}
      </div>
    );
  }
  const active = cn(
    rowClass,
    'hover:bg-muted focus-visible:bg-muted focus-visible:outline-none',
    className,
  );
  return href ? (
    <Link href={href} className={active}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={active}>
      {content}
    </button>
  );
}

function SoonBadge() {
  const t = useTranslations('workspace.nav');
  const large = useLargeNav();
  return (
    <span
      className={cn(
        'shrink-0 rounded-full border border-dashed font-medium text-muted-foreground',
        large ? 'px-2.5 py-0.5 text-xs' : 'px-2 py-px text-[0.6875rem]',
      )}
    >
      {t('soon')}
    </span>
  );
}

/** A count at the end of a row. */
export function NavCount({ count }: { count: number }) {
  const large = useLargeNav();
  return (
    <span
      className={cn('shrink-0 text-muted-foreground tabular-nums', large ? 'text-sm' : 'text-xs')}
    >
      {count}
    </span>
  );
}

/** A titled group of rows. */
export function NavSection({ title, children }: { title?: string; children: ReactNode }) {
  const large = useLargeNav();
  return (
    <section className="flex flex-col gap-0.5">
      {title && (
        <h3
          className={cn(
            'font-semibold tracking-wider text-muted-foreground uppercase',
            large ? 'px-3 pt-5 pb-1.5 text-xs' : 'px-2.5 pt-3 pb-1 text-[0.6875rem]',
          )}
        >
          {title}
        </h3>
      )}
      {children}
    </section>
  );
}
