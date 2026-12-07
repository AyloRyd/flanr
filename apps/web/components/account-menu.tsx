'use client';

import { Show, SignInButton, UserButton, useUser } from '@clerk/nextjs';
import { Settings, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/**
 * Over the map Clerk's button lies on top of the avatar that `AvatarRings` draws, unseen, and
 * only opens its menu. As styles: Clerk's own win over classes.
 */
const fill = { width: '100%', height: '100%' };
const floatingElements = {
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
 * Floating, it stands over the map beside the map buttons and is as large as they are.
 */
export function AccountMenu({ floating = false }: { floating?: boolean }) {
  const t = useTranslations('auth');
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  const elements = {
    ...(floating ? floatingElements : {}),
    ...(email ? { userPreviewSecondaryIdentifier: showText(email) } : {}),
  };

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
        <AvatarRings floating={floating}>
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
        </AvatarRings>
      </Show>
    </>
  );
}

/**
 * Over the map, the avatar with the size and corners of the map buttons: a thin white ring
 * outside and a ring in Flanr's colour that glows inside it. The avatar is drawn here, so that
 * it sits exactly in the middle of the rings; Clerk's own lies over it to open the menu.
 */
function AvatarRings({ floating, children }: { floating: boolean; children: ReactNode }) {
  const { user } = useUser();
  if (!floating) return children;
  return (
    <div className="relative size-10 rounded-xl bg-white p-px outline-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2 shadow-[0_0_8px_1px_color-mix(in_oklch,var(--primary)_35%,transparent)]">
      <div className="size-full rounded-[calc(var(--radius-xl)-1px)] bg-primary p-[2px]">
        {user && (
          // A Clerk avatar, which Next.js does not need to resize.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.imageUrl}
            alt=""
            className="size-full rounded-[calc(var(--radius-xl)-3px)] object-cover"
          />
        )}
      </div>
      <div className="absolute inset-0">{children}</div>
    </div>
  );
}
