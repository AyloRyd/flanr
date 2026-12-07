'use client';

import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const rowClass =
  'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors';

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
  const content = (
    <>
      <Icon aria-hidden className="size-4.5 shrink-0 text-muted-foreground" />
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
  return (
    <span className="shrink-0 rounded-full border border-dashed px-2 py-px text-[0.6875rem] font-medium text-muted-foreground">
      {t('soon')}
    </span>
  );
}

/** A count at the end of a row. */
export function NavCount({ count }: { count: number }) {
  return <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{count}</span>;
}

/** A titled group of rows. */
export function NavSection({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-0.5">
      {title && (
        <h3 className="px-2.5 pt-3 pb-1 text-[0.6875rem] font-semibold tracking-wider text-muted-foreground uppercase">
          {title}
        </h3>
      )}
      {children}
    </section>
  );
}
