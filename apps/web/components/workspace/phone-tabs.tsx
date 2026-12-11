'use client';

import { Bookmark, CircleUserRound, Map as MapIcon, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { mapOverlay } from '@/lib/map/panel-room';
import { cn } from '@/lib/utils';

/** The tabs of the phone's bottom bar: the map, the saved cities, and the profile. */
export type PhoneTab = 'map' | 'saved' | 'profile';

interface PhoneTabBarProps {
  tab: PhoneTab;
  onChange: (tab: PhoneTab) => void;
}

/**
 * The bottom bar of phones, as on common map services (§6.1): the map, the saved cities and the
 * profile, of which only the map does something yet. It keeps clear of the phone's system bar. A
 * guest's Saved and Profile go straight to the sign-in page (FR-AUTH-002).
 */
export function PhoneTabBar({ tab, onChange }: PhoneTabBarProps) {
  const t = useTranslations('workspace.tabs');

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
        label={t('profile')}
        active={tab === 'profile'}
        onClick={() => onChange('profile')}
      />
    </nav>
  );
}

interface TabProps {
  icon: LucideIcon;
  label: string;
  active: boolean;
  onClick: () => void;
}

/** One tab: an icon in a lit pill while it is active, and its name under it. */
function Tab({ icon: Icon, label, active, onClick }: TabProps) {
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
        <Icon aria-hidden className="size-5" />
      </span>
      {label}
    </button>
  );
}
