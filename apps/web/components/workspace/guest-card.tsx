'use client';

import { ArrowRight, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSignIn } from '@/components/use-sign-in';
import { cn } from '@/lib/utils';

/**
 * In place of the signed-in user's card, for a guest: the same card with an empty avatar, as one
 * button that leads to the sign-in page (FR-AUTH-002).
 */
export function GuestCard({ className }: { className?: string }) {
  const t = useTranslations('workspace');
  const signIn = useSignIn();

  return (
    <button
      type="button"
      onClick={signIn}
      className={cn(
        'group flex w-full items-center gap-3 rounded-xl border bg-linear-to-br from-primary/12 via-background to-background p-3 text-left transition-colors hover:from-primary/20 focus-visible:outline-2 focus-visible:outline-ring',
        className,
      )}
    >
      <AvatarRing />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{t('signIn')}</span>
        <span className="block text-xs text-muted-foreground">{t('guest')}</span>
      </span>
      <ArrowRight
        aria-hidden
        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
      />
    </button>
  );
}

/** An empty avatar in the ring of Flanr's colours that the signed-in user's picture has. */
export function AvatarRing({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <span className="shrink-0 rounded-full bg-linear-to-tr from-primary to-amber-400 p-0.5 shadow-[0_0_10px_1px_color-mix(in_oklch,var(--primary)_35%,transparent)]">
      <span
        className={cn(
          'grid place-items-center rounded-full border-2 border-background bg-muted text-muted-foreground',
          size === 'md' ? 'size-9' : 'size-6',
        )}
      >
        <UserRound aria-hidden className={size === 'md' ? 'size-4.5' : 'size-3.5'} />
      </span>
    </span>
  );
}
