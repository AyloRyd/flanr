'use client';

import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import { Settings, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** The size and shadow of the buttons over the map, as styles: Clerk's own win over classes. */
const floatingAvatar = {
  width: '2.5rem',
  height: '2.5rem',
  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
};

/**
 * Sign in for guests, the account menu for signed-in users. Clerk's menu has the account
 * settings, where the email address is changed (FR-AUTH-008), signing out (FR-AUTH-007) and
 * a link to the user's own profile.
 * A client component, so that it changes as soon as the user signs in or out; on the server
 * Clerk renders it with the session of the request.
 * Floating, it stands over the map beside the map buttons and is as large as they are.
 */
export function AccountMenu({ floating = false }: { floating?: boolean }) {
  const t = useTranslations('auth');

  return (
    <>
      <Show when="signed-out">
        {/* Clerk returns the user to the page they were on after signing in. */}
        <SignInButton mode="redirect">
          <Button
            variant="outline"
            className={cn(
              'rounded-full',
              floating && 'h-10 bg-background shadow-md dark:bg-background dark:hover:bg-muted',
            )}
          >
            {t('signIn')}
          </Button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <UserButton appearance={{ elements: { avatarBox: floating ? floatingAvatar : {} } }}>
          <UserButton.MenuItems>
            <UserButton.Link
              label={t('profile')}
              labelIcon={<UserRound className="size-4" />}
              href="/me"
            />
            <UserButton.Link
              label={t('settings')}
              labelIcon={<Settings className="size-4" />}
              href="/settings"
            />
          </UserButton.MenuItems>
        </UserButton>
      </Show>
    </>
  );
}
