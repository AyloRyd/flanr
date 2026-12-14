'use client';

import { useClerk, useUser } from '@clerk/nextjs';
import { CircleUserRound, LogOut, UserRoundCog } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { GuestCard } from '@/components/workspace/guest-card';
import { SourceLink } from '@/components/workspace/sidebar/sidebar';
import { SidebarNav, type SidebarNavProps } from '@/components/workspace/sidebar/sidebar-nav';
import { cn } from '@/lib/utils';

interface AccountScreenProps extends SidebarNavProps {
  /** Closes the screen without going back, for a page that takes its place. */
  onLeave: () => void;
}

/**
 * The account screen of phones, over the whole map (§6.1): the account and the navigation of
 * the left panel of wide screens (FR-MAP-008). It has no back button: the phone's own back
 * gesture or button closes it, as a step in the browser's history.
 */
export function AccountScreen({ onLeave, ...nav }: AccountScreenProps) {
  const t = useTranslations('workspace.account');
  const { user } = useUser();
  const clerk = useClerk();

  return (
    <section
      aria-label={t('label')}
      // Over the whole screen, its content clear of the system bars of the Android app.
      className="absolute inset-0 z-50 flex flex-col overflow-y-auto bg-background pt-(--inset-top) pb-(--inset-bottom)"
    >
      <div className="flex flex-col gap-5 px-4 pt-4 pb-6">
        {user ? (
          <div className="flex flex-col gap-1 rounded-xl border bg-linear-to-br from-primary/12 via-background to-background p-2">
            <div className="flex items-center gap-3 p-2">
              {/* A Clerk avatar, which Next.js does not need to resize. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={user.imageUrl} alt="" className="size-14 rounded-full" />
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold">{user.fullName ?? user.username}</p>
                {user.primaryEmailAddress && (
                  <p className="truncate text-sm text-muted-foreground">
                    {user.primaryEmailAddress.emailAddress}
                  </p>
                )}
              </div>
            </div>
            <AccountLink icon={<UserRoundCog />} onClick={() => clerk.openUserProfile()}>
              {t('manage')}
            </AccountLink>
            <AccountLink
              icon={<LogOut />}
              onClick={() => {
                // To the landing page with its sign-in form.
                onLeave();
                void clerk.signOut({ redirectUrl: '/' });
              }}
            >
              {t('signOut')}
            </AccountLink>
          </div>
        ) : (
          <GuestCard />
        )}

        <SidebarNav {...nav} large />
        <SourceLink className="px-3 py-3 text-sm" />
      </div>
    </section>
  );
}

interface AccountLinkProps {
  icon: ReactNode;
  children: ReactNode;
  onClick: () => void;
}

/** A line of the account card. */
function AccountLink({ icon, children, onClick }: AccountLinkProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-12 items-center gap-4 rounded-lg px-3 py-2.5 text-left text-base hover:bg-muted [&_svg]:size-5.5 [&_svg]:text-muted-foreground"
    >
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
