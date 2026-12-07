'use client';

import { SignInButton, useClerk, useUser } from '@clerk/nextjs';
import { ArrowUpRight, LogOut, X } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useCallback, useRef, useState } from 'react';
import { AccountMenuPanel } from '@/components/account-menu';
import { Button } from '@/components/ui/button';
import { SidebarNav, type SidebarNavProps } from '@/components/workspace/sidebar/sidebar-nav';
import { cn } from '@/lib/utils';

const sourceCode = 'https://github.com/AyloRyd/flanr';

/**
 * The left panel of wide screens (FR-MAP-008, §6.1): Flanr's name, the navigation, and the
 * account with the link to Flanr's source code at the bottom.
 */
export function Sidebar({
  className,
  onClose,
  ...nav
}: Omit<SidebarNavProps, 'guestPrompt'> & {
  /** Closes the panel, as the button before the search bar does. */
  onClose: () => void;
  className?: string;
}) {
  const t = useTranslations('workspace');

  return (
    <aside
      aria-label={t('leftPanel')}
      className={cn(
        'flex flex-col overflow-hidden rounded-xl border bg-background shadow-md',
        className,
      )}
    >
      {/* Set apart as the account at the bottom is: a line and a tint of Flanr's colour. */}
      <header className="flex items-center justify-between gap-2 border-b bg-linear-to-br from-primary/12 via-background to-background pt-3 pr-3 pb-3 pl-3.5">
        <Wordmark />
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('closeLeftPanel')}
          onClick={onClose}
          className="size-8 text-muted-foreground"
        >
          <X />
        </Button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pt-2 pb-2">
        <SidebarNav {...nav} guestPrompt={<GuestPrompt />} />
      </div>
      <footer className="flex flex-col gap-2 border-t p-2">
        <AccountCard />
        <SourceLink />
      </footer>
    </aside>
  );
}

/** Flanr's name in its colour, until it has a logo. */
function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2 rounded-md">
      <span
        aria-hidden
        className="grid size-7 place-items-center rounded-lg bg-primary text-sm font-black text-primary-foreground shadow-[0_0_10px_1px_color-mix(in_oklch,var(--primary)_40%,transparent)]"
      >
        F
      </span>
      <span className="text-lg font-bold tracking-tight">Flanr</span>
    </Link>
  );
}

/**
 * The signed-in user at the bottom of the panel, or an offer to sign in. A click opens the
 * account menu beside the panel: profile, settings, the account and signing out.
 */
function AccountCard() {
  const t = useTranslations('workspace');
  const { user } = useUser();
  const clerk = useClerk();
  const card = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  if (!user) return <GuestPrompt />;
  const email = user.primaryEmailAddress?.emailAddress;
  return (
    <div
      ref={card}
      className="flex items-center gap-1 overflow-hidden rounded-xl border bg-linear-to-br from-primary/12 via-background to-background p-1.5"
    >
      <button
        type="button"
        aria-label={t('account.menu')}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1.5 text-left hover:bg-background/60 focus-visible:outline-2 focus-visible:outline-ring aria-expanded:bg-background/60"
      >
        <span className="shrink-0 rounded-full bg-linear-to-tr from-primary to-amber-400 p-0.5 shadow-[0_0_10px_1px_color-mix(in_oklch,var(--primary)_35%,transparent)]">
          {/* A Clerk avatar, which Next.js does not need to resize. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={user.imageUrl}
            alt=""
            className="size-9 rounded-full border-2 border-background object-cover"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">
            {user.fullName ?? user.username}
          </span>
          {email && <span className="block truncate text-xs text-muted-foreground">{email}</span>}
        </span>
      </button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t('account.signOut')}
        onClick={() => void clerk.signOut({ redirectUrl: '/map' })}
        className="shrink-0 text-muted-foreground"
      >
        <LogOut />
      </Button>
      {menuOpen && <AccountMenuPanel anchor={card} onClose={closeMenu} />}
    </div>
  );
}

function GuestPrompt() {
  const t = useTranslations('workspace');
  return (
    <div className="flex flex-col items-start gap-3 rounded-xl border bg-linear-to-br from-primary/12 via-background to-background p-3 text-sm">
      <p>{t('guest')}</p>
      <SignInButton mode="redirect">
        <Button size="sm">{t('signIn')}</Button>
      </SignInButton>
    </div>
  );
}

/** Flanr is open source: a quiet link to its repository. */
export function SourceLink({ className }: { className?: string }) {
  const t = useTranslations('workspace.nav');
  return (
    <a
      href={sourceCode}
      target="_blank"
      rel="noreferrer"
      className={cn(
        'group flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground',
        className,
      )}
    >
      <GitHubMark />
      <span className="flex-1">{t('source')}</span>
      <ArrowUpRight
        aria-hidden
        className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </a>
  );
}

/** GitHub's mark (Octicons, MIT). */
function GitHubMark() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-4 fill-current">
      <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z" />
    </svg>
  );
}
