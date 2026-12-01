'use client';

import type { MapCity, UserMap } from '@flanr/shared';
import { useClerk, useUser } from '@clerk/nextjs';
import {
  ArrowLeft,
  CircleUserRound,
  LogOut,
  Settings,
  UserRound,
  UserRoundCog,
} from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Segmented } from '@/components/ui/segmented';
import { LeftPanel } from '@/components/workspace/left-panel';
import { cn } from '@/lib/utils';

const themes = ['light', 'dark', 'system'] as const;
type Theme = (typeof themes)[number];

interface AccountScreenProps {
  /** The signed-in user's cities; null for a guest. */
  data: UserMap | null;
  onSelectCity: (city: MapCity) => void;
  onClose: () => void;
  /** Closes the screen without going back, for a page that takes its place. */
  onLeave: () => void;
}

/**
 * The account screen of phones, over the whole map (§6.1): the account, the theme and the
 * user's Visited and Planned lists (FR-MAP-008), which wide screens have in the left panel.
 */
export function AccountScreen({ data, onSelectCity, onClose, onLeave }: AccountScreenProps) {
  const t = useTranslations('workspace.account');
  const tAuth = useTranslations('auth');
  const tTheme = useTranslations('theme');
  const { user } = useUser();
  const clerk = useClerk();
  const { theme, setTheme } = useTheme();

  return (
    <section
      aria-label={t('label')}
      className="absolute inset-0 z-50 flex flex-col overflow-y-auto bg-background"
    >
      <div className="sticky top-0 z-10 flex items-center gap-2 bg-background/95 p-2 backdrop-blur">
        <Button variant="ghost" size="icon" aria-label={t('close')} onClick={onClose}>
          <ArrowLeft />
        </Button>
        <h2 className="text-lg font-semibold">{t('label')}</h2>
      </div>

      <div className="flex flex-col gap-5 px-4 pb-6">
        {user ? (
          <div className="flex flex-col gap-1 rounded-xl border p-2">
            <div className="flex items-center gap-3 p-2">
              {/* A Clerk avatar, which Next.js does not need to resize. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={user.imageUrl} alt="" className="size-12 rounded-full" />
              <div className="min-w-0">
                <p className="truncate font-medium">{user.fullName ?? user.username}</p>
                {user.username && (
                  <p className="truncate text-sm text-muted-foreground">{user.username}</p>
                )}
              </div>
            </div>
            <AccountLink icon={<UserRound />} href="/me">
              {tAuth('profile')}
            </AccountLink>
            <AccountLink icon={<Settings />} href="/settings">
              {tAuth('settings')}
            </AccountLink>
            <AccountLink icon={<UserRoundCog />} onClick={() => clerk.openUserProfile()}>
              {t('manage')}
            </AccountLink>
            <AccountLink
              icon={<LogOut />}
              onClick={() => {
                // Back to the map as a guest.
                onLeave();
                void clerk.signOut({ redirectUrl: '/map' });
              }}
            >
              {t('signOut')}
            </AccountLink>
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-muted-foreground">{tTheme('label')}</p>
          <Segmented
            label={tTheme('label')}
            options={themes}
            value={(theme ?? 'system') as Theme}
            onChange={setTheme}
            optionLabel={(option) => tTheme(option)}
            className="text-sm"
          />
        </div>

        {/* For a guest it offers to sign in. */}
        <LeftPanel
          data={data}
          onSelectCity={onSelectCity}
          className="rounded-xl border p-3 shadow-none"
        />
      </div>
    </section>
  );
}

interface AccountLinkProps {
  icon: ReactNode;
  children: ReactNode;
  href?: string;
  onClick?: () => void;
}

/** A line of the account card: a link to a page, or a button. */
function AccountLink({ icon, children, href, onClick }: AccountLinkProps) {
  const className =
    'flex items-center gap-4 rounded-lg px-3 py-2.5 text-left hover:bg-muted [&_svg]:size-5 [&_svg]:text-muted-foreground';
  return href ? (
    <Link href={href} className={className}>
      {icon}
      {children}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {icon}
      {children}
    </button>
  );
}

/** The button of the phone's search bar that opens the account screen: the avatar, or a sign. */
export function AccountButton({ onClick, className }: { onClick: () => void; className?: string }) {
  const t = useTranslations('workspace.account');
  const { user } = useUser();

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t('open')}
      onClick={onClick}
      className={cn('rounded-full', className)}
    >
      {user ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.imageUrl} alt="" className="size-8 rounded-full" />
      ) : (
        <CircleUserRound className="size-6" />
      )}
    </Button>
  );
}
