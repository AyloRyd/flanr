'use client';

import { Show, SignInButton, UserButton, useUser } from '@clerk/nextjs';
import { Settings, UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { AvatarRing } from '@/components/workspace/guest-card';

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
        <UserMenu />
      </Show>
    </>
  );
}

/**
 * Over the map only guests have a button at the top: a signed-in user opens the account menu
 * from the account at the bottom of the left panel (§6.1).
 */
export function FloatingSignIn({ className }: { className?: string }) {
  return (
    <Show when="signed-out">
      <div className={className}>
        <SignIn floating />
      </div>
    </Show>
  );
}

function SignIn({ floating = false }: { floating?: boolean }) {
  const t = useTranslations('auth');
  return (
    // Clerk returns the user to the page they were on after signing in.
    <SignInButton mode="redirect">
      {floating ? (
        // As the buttons over the map, with the empty avatar of the left panel's guest card.
        <Button
          variant="outline"
          className="h-10 gap-2 rounded-xl bg-background bg-clip-border pr-3.5 pl-1.5 shadow-md sm:h-11 dark:border-border dark:bg-background dark:hover:bg-muted"
        >
          <AvatarRing size="sm" />
          {t('signIn')}
        </Button>
      ) : (
        <Button variant="outline" className="rounded-lg">
          {t('signIn')}
        </Button>
      )}
    </SignInButton>
  );
}

interface AccountMenuPanelProps {
  /** What opened the panel; a click on it is not a click outside. */
  anchor: RefObject<HTMLElement | null>;
  onClose: () => void;
}

/** The room between the left panel and the menu beside it, as between the panels and the edges. */
const gap = 12;

/**
 * Clerk's account menu on its own, without Clerk's button, beside the left panel: its bottom in
 * line with the bottom of the anchor, so that it grows upwards. Clerk places its own popup only
 * below or above its button, which over the left panel would cover the navigation.
 */
export function AccountMenuPanel({ anchor, onClose }: AccountMenuPanelProps) {
  const panel = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ left: number; bottom: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const element = anchor.current;
      if (!element) return;
      const side = (element.closest('aside') ?? element).getBoundingClientRect();
      const { bottom } = element.getBoundingClientRect();
      setPlace({ left: side.right + gap, bottom: window.innerHeight - bottom });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [anchor]);

  useEffect(() => {
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (panel.current?.contains(target) || anchor.current?.contains(target)) return;
      onClose();
    };
    const escape = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [anchor, onClose]);

  if (!place) return null;
  return createPortal(
    <div ref={panel} className="fixed z-50" style={place}>
      <UserMenu standalone={(opened) => !opened && onClose()} />
    </div>,
    document.body,
  );
}

/**
 * Clerk's button with its menu, which has Flanr's profile and settings among its items. With
 * `standalone`, only the menu, which calls it when it closes itself.
 */
function UserMenu({ standalone }: { standalone?: (opened: boolean) => void }) {
  const t = useTranslations('auth');
  const { user } = useUser();
  const email = user?.primaryEmailAddress?.emailAddress;
  const elements = email ? { userPreviewSecondaryIdentifier: showText(email) } : {};
  const items = (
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
  );

  if (!standalone) return <UserButton appearance={{ elements }}>{items}</UserButton>;
  return (
    <UserButton __experimental_asProvider appearance={{ elements }}>
      {items}
      <UserButton.__experimental_Outlet __experimental_asStandalone={standalone} />
    </UserButton>
  );
}
