'use client';

import { Show, SignInButton, UserButton } from '@clerk/nextjs';
import { Settings, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Over the map the avatar has the size and corners of the map buttons, with a ring in Flanr's
 * colour that glows and a thinner white one around it. As styles: Clerk's own win over classes.
 */
const rings = '3.5px';
const floatingAvatar = {
  // With its rings, as large as a map button and in line with it.
  width: `calc(2.5rem - 2 * ${rings})`,
  height: `calc(2.5rem - 2 * ${rings})`,
  margin: rings,
  borderRadius: `calc(var(--radius-xl) - ${rings})`,
  boxShadow: [
    '0 0 0 2px var(--primary)',
    `0 0 0 ${rings} #ffffff`,
    '0 0 12px 3px color-mix(in oklch, var(--primary) 55%, transparent)',
  ].join(', '),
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
