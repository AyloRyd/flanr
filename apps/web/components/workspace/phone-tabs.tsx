'use client';

import { useUser } from '@clerk/nextjs';
import { Bookmark, CircleUserRound, Map as MapIcon, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { mapOverlay } from '@/lib/map/panel-room';
import { cn } from '@/lib/utils';

/** The tabs of the phone's bottom bar: the map, the saved cities and lists, and the account. */
export type PhoneTab = 'map' | 'saved' | 'profile';

interface PhoneTabBarProps {
  tab: PhoneTab;
  onChange: (tab: PhoneTab) => void;
}

/**
 * The bottom bar of phones, as on common map services (§6.1): the map, the saved cities and the
 * account. It stays over the screens it opens, and keeps clear of the phone's system bar. A
 * guest's Saved and Profile go straight to the sign-in page (FR-AUTH-002).
 */
export function PhoneTabBar({ tab, onChange }: PhoneTabBarProps) {
  const t = useTranslations('workspace.tabs');
  const { user } = useUser();
  const avatar = user ? (
    // A Clerk avatar, which Next.js does not need to resize.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={user.imageUrl} alt="" className="size-6 rounded-full" />
  ) : null;

  return (
    <nav
      {...mapOverlay}
      aria-label={t('label')}
      className="absolute inset-x-0 bottom-0 z-[60] grid grid-cols-3 border-t bg-background/95 pb-(--inset-bottom) backdrop-blur sm:hidden"
    >
      <Tab icon={MapIcon} label={t('map')} active={tab === 'map'} onClick={() => onChange('map')} />
      <Tab
        icon={Bookmark}
        label={t('saved')}
        active={tab === 'saved'}
        onClick={() => onChange('saved')}
      />
      <Tab
        icon={CircleUserRound}
        picture={avatar}
        label={t('profile')}
        active={tab === 'profile'}
        onClick={() => onChange('profile')}
      />
    </nav>
  );
}

interface TabProps {
  icon: LucideIcon;
  /** Drawn instead of the icon, such as the user's avatar. */
  picture?: ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

/** One tab: an icon in a lit pill while it is active, and its name under it. */
function Tab({ icon: Icon, picture, label, active, onClick }: TabProps) {
  return (
    <button
      type="button"
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
      className={cn(
        'flex h-[4.625rem] flex-col items-center justify-center gap-1 text-xs font-medium outline-none focus-visible:bg-muted',
        active ? 'text-foreground' : 'text-muted-foreground',
      )}
    >
      <span
        className={cn(
          'grid h-8 w-14 place-items-center rounded-lg transition-colors',
          active && 'bg-primary/15 text-primary',
        )}
      >
        {picture ?? <Icon aria-hidden className="size-5" />}
      </span>
      {label}
    </button>
  );
}

/**
 * A screen of a tab of the bottom bar, over the whole map above the bar: for now only its title;
 * what goes on the Saved and Profile screens comes later (§6.1).
 */
export function PhoneScreen({ tab }: { tab: Exclude<PhoneTab, 'map'> }) {
  const t = useTranslations('workspace.tabs');

  return (
    <section
      aria-label={t(tab)}
      // Clear of the bottom bar and the system bars of the Android app.
      className="absolute inset-0 z-50 flex flex-col bg-background pt-(--inset-top) pb-[calc(4.625rem+var(--inset-bottom))]"
    >
      <h2 className="px-4 pt-4 text-xl font-semibold">{t(tab)}</h2>
    </section>
  );
}
