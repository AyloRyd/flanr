'use client';

import { Show, SignInButton, UserButton, useUser } from '@clerk/nextjs';
import { Settings, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Clerk's button can lie on top of what Flanr draws, unseen, and only open its menu. As styles:
 * Clerk's own win over classes.
 */
const fill = { width: '100%', height: '100%' };
const coverElements = {
  rootBox: fill,
  userButtonBox: fill,
  // The whole button unseen, its hover and focus rings too; the avatar in its menu stays.
  userButtonTrigger: { ...fill, opacity: 0 },
};

/**
 * Styles that show `text` in place of an element's own text. Clerk's menu shows the username
 * under the name when there is one and offers no way to choose the email address instead.
 */
function showText(text: string) {
  const cssString = `"${text.replace(/[\\"]/g, '\\$&').replace(/\n/g, ' ')}"`;
  return { fontSize: 0, '&::after': { content: cssString, fontSize: '0.8125rem' } };
}

/**
 * Sign in for guests, the account menu for signed-in users. Clerk's menu has the name and the
 * email address at its top, the account settings, where the email address is changed
 * (FR-AUTH-008), signing out (FR-AUTH-007) and a link to the user's own profile.
 * A client component, so that it changes as soon as the user signs in or out; on the server
 * Clerk renders it with the session of the request.
 */
export function AccountMenu() {
  return (
    <>
      <Show when="signed-out">
        <SignIn />
      </Show>
      <Show when="signed-in">
        <UserMenu cover={false} />
      </Show>
    </>
  );
}

/**
 * Over the map only guests have a button at the top: a signed-in user opens the account menu
 * from the account at the bottom of the left panel (§6.1).
 */
export function FloatingSignIn() {
  return (
    <Show when="signed-out">
      <SignIn floating />
    </Show>
  );
}

function SignIn({ floating = false }: { floating?: boolean }) {
  const t = useTranslations('auth');
  return (
    // Clerk returns the user to the page they were on after signing in.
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
  );
}

/**
 * The account menu that opens from what `children` draws, for a signed-in user: Clerk's button
 * lies unseen over it.
 */
export function AccountMenuCover({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      {children}
      <div className="absolute inset-0">
        <UserMenu cover />
      </div>
    </div>
  );
}

/** Clerk's button with its menu, which has Flanr's profile and settings among its items. */
function UserMenu({ cover }: { cover: boolean }) {
  const t = useTranslations('auth');
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  const elements = {
    ...(cover ? coverElements : {}),
    ...(email ? { userPreviewSecondaryIdentifier: showText(email) } : {}),
  };

  return (
    <UserButton appearance={{ elements }}>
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
  );
}
