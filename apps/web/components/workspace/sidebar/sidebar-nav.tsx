'use client';

import type { CitySummary, List, MapCity, UserMap, VisitedMapCity } from '@flanr/shared';
import {
  type LucideIcon,
  ArrowLeft,
  Bookmark,
  ChartColumn,
  Earth,
  Eye,
  EyeOff,
  HandHeart,
  Heart,
  History,
  Languages,
  ListChecks,
  MapPinCheck,
  Newspaper,
  Palette,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';
import { RatingValue } from '@/components/city/rating-value';
import { ThemeChoices } from '@/components/theme-choices';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { InfoTip } from '@/components/ui/info-tip';
import { CityList } from '@/components/workspace/city-list';
import {
  CustomListCities,
  CustomLists,
  NewListButton,
} from '@/components/workspace/sidebar/custom-lists';
import { useSignIn } from '@/components/use-sign-in';
import {
  LargeNavContext,
  NavCount,
  NavItem,
  NavSection,
  navIconClass,
  navRowClass,
  useLargeNav,
} from '@/components/workspace/sidebar/nav-item';
import { cn } from '@/lib/utils';

/** The lists that can be shown on the map. */
export type MapList = 'visited' | 'planned' | 'wishlist';

/** What the panel shows: the navigation, or one of the lists in its place. */
type View =
  | { kind: 'home' }
  | { kind: 'visited' }
  | { kind: 'planned' }
  | { kind: 'wishlist' }
  | { kind: 'lists' }
  | { kind: 'list'; list: List }
  | { kind: 'theme' };

export interface SidebarNavProps {
  /** The signed-in user's cities; null for a guest. */
  data: UserMap | null;
  /** Which of the lists are on the map, and a way to change it. */
  onMap: Record<MapList, boolean>;
  onOnMapChange: (list: MapList, shown: boolean) => void;
  onSelectCity: (city: MapCity) => void;
  /** A city of a custom list, which carries no position. */
  onSelectListCity: (city: CitySummary) => void;
}

/**
 * The navigation of the left panel and of the phone's account screen (FR-MAP-008, §6.1): every
 * part of Flanr, with what is not built yet marked as coming. A list opens in its place.
 * On the phone's screen it is larger, for a finger, and every theme opens as a page of its own.
 */
export function SidebarNav({ large = false, ...props }: SidebarNavProps & { large?: boolean }) {
  return (
    <LargeNavContext value={large}>
      <NavViews {...props} />
    </LargeNavContext>
  );
}

function NavViews(props: SidebarNavProps) {
  const [view, setView] = useState<View>({ kind: 'home' });
  const [listsVersion, setListsVersion] = useState(0);
  const home = () => setView({ kind: 'home' });

  switch (view.kind) {
    case 'home':
      return <Home {...props} onOpen={setView} />;
    case 'visited':
    case 'planned':
    case 'wishlist':
      return <DefaultListView {...props} kind={view.kind} onBack={home} />;
    case 'lists':
      return (
        <SubView
          title={<ListsTitle />}
          action={<NewListButton onCreated={() => setListsVersion((version) => version + 1)} />}
          onBack={home}
        >
          <CustomLists version={listsVersion} onOpen={(list) => setView({ kind: 'list', list })} />
        </SubView>
      );
    case 'list':
      return (
        <SubView title={view.list.title} onBack={() => setView({ kind: 'lists' })}>
          <CustomListCities list={view.list} onSelect={props.onSelectListCity} />
        </SubView>
      );
    case 'theme':
      return (
        <SubView title={<ThemeTitle />} onBack={home}>
          <ThemeChoices large />
        </SubView>
      );
  }
}

function Home({
  data,
  onMap,
  onOnMapChange,
  onOpen,
}: SidebarNavProps & {
  onOpen: (view: View) => void;
}) {
  const t = useTranslations('workspace.nav');
  const large = useLargeNav();
  const signIn = useSignIn();
  // A guest has no lists: what needs an account sends them to sign in (FR-AUTH-002).
  const open = (view: View) => (data ? onOpen(view) : signIn());
  // The eye sits inside the row: the row lights up as a whole, and the eye again under the pointer.
  const listRow = (list: MapList, icon: LucideIcon) => (
    <div className="flex items-center rounded-lg pr-0.5 transition-colors hover:bg-muted has-[button:focus-visible]:bg-muted">
      <div className="min-w-0 flex-1">
        <NavItem
          icon={icon}
          label={t(list)}
          value={data && <NavCount count={data[list].length} />}
          onClick={() => open({ kind: list })}
          className="hover:bg-transparent focus-visible:bg-transparent"
        />
      </div>
      {data && (
        <OnMapButton
          list={list}
          shown={onMap[list]}
          empty={data[list].length === 0}
          onChange={(shown) => onOnMapChange(list, shown)}
        />
      )}
    </div>
  );

  return (
    <nav aria-label={t('label')} className="flex flex-col gap-1">
      <NavSection title={t('social')}>
        <NavItem icon={Newspaper} label={t('feed')} soon />
      </NavSection>

      <NavSection title={t('yourCities')}>
        {listRow('visited', MapPinCheck)}
        {listRow('planned', Bookmark)}
        {listRow('wishlist', Heart)}
        {/* A guest has no statistics: the row sends them to sign in (FR-AUTH-002). */}
        <NavItem
          icon={ChartColumn}
          label={t('stats')}
          {...(data ? { href: '/me/stats' } : { onClick: signIn })}
        />
      </NavSection>

      <NavSection title={t('explore')}>
        <NavItem icon={ListChecks} label={t('lists')} onClick={() => open({ kind: 'lists' })} />
        <NavItem icon={Earth} label={t('countries')} soon />
        <NavItem icon={History} label={t('recent')} soon />
        <NavItem icon={HandHeart} label={t('contributions')} soon />
      </NavSection>

      <NavSection title={t('preferences')}>
        <NavItem icon={Settings} label={t('settings')} soon />
        <NavItem icon={Languages} label={t('language')} soon />
        {/* On a phone every theme is a page of the screen; in the panel, a dialog over the map. */}
        <ThemeRow onMore={large ? () => onOpen({ kind: 'theme' }) : undefined} />
      </NavSection>
    </nav>
  );
}

interface OnMapButtonProps {
  list: MapList;
  shown: boolean;
  /** A list without cities has nothing to show, so the eye is inactive. */
  empty: boolean;
  onChange: (shown: boolean) => void;
}

/** The eye beside a list that shows or hides its cities on the map. */
function OnMapButton({ list, shown, empty, onChange }: OnMapButtonProps) {
  const t = useTranslations('workspace.nav');
  const large = useLargeNav();
  const Icon = shown ? Eye : EyeOff;
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t('onMap', { list: t(list) })}
      aria-pressed={shown}
      disabled={empty}
      onClick={() => onChange(!shown)}
      // Darker than the row under it, which is lit already.
      className={cn(
        'shrink-0 hover:bg-foreground/10 dark:hover:bg-foreground/10',
        large ? 'size-11' : 'size-8',
        !shown && 'text-muted-foreground',
      )}
    >
      <Icon aria-hidden className={large ? 'size-5.5' : undefined} />
    </Button>
  );
}

/**
 * The interface's theme: one click switches between light and dark, as on the landing page, and
 * a second button opens every theme, the dark grey and the system's among them. The map has its
 * own light and colours.
 */
function ThemeRow({ onMore }: { onMore: (() => void) | undefined }) {
  const t = useTranslations('theme');
  const tNav = useTranslations('workspace.nav');
  const large = useLargeNav();
  const [dialogOpen, setDialogOpen] = useState(false);
  const buttonClass = cn('shrink-0 text-muted-foreground', large ? 'size-11' : 'size-8');
  const iconClass = large ? 'size-5.5' : 'size-4.5';

  return (
    <div className={cn(navRowClass(large), 'relative py-0 pr-0.5', large ? 'min-h-12' : 'min-h-9')}>
      <Palette aria-hidden className={navIconClass(large)} />
      <span className="flex flex-1 items-center gap-1">
        {t('label')}
        {/* Above the row, as wide as the panel: below it the panel may end. */}
        <InfoTip
          label={tNav('themeInfoLabel')}
          text={tNav('themeInfo')}
          className="inset-x-1 bottom-full mb-1"
        />
      </span>
      <ThemeToggle className={buttonClass} iconClassName={iconClass} />
      <Button
        variant="ghost"
        size="icon"
        aria-label={t('more')}
        onClick={onMore ?? (() => setDialogOpen(true))}
        className={buttonClass}
      >
        <SlidersHorizontal aria-hidden className={iconClass} />
      </Button>
      {!onMore && (
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>{t('title')}</DialogTitle>
              <DialogDescription>{t('description')}</DialogDescription>
            </DialogHeader>
            <ThemeChoices />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

function ThemeTitle() {
  const t = useTranslations('theme');
  return <>{t('title')}</>;
}

function DefaultListView({
  data,
  kind,
  onBack,
  onSelectCity,
}: SidebarNavProps & { kind: MapList; onBack: () => void }) {
  const t = useTranslations('workspace');
  const title = t(`nav.${kind}`);

  // Only a signed-in user opens a list; a guest is sent to sign in.
  if (!data) return null;
  return (
    <SubView title={title} count={data[kind].length} onBack={onBack}>
      {kind === 'visited' ? (
        <CityList
          label={t('lists.visited')}
          cities={data.visited}
          empty={t('lists.noVisited')}
          details={(city) => <VisitedDetails city={city} />}
          onSelect={onSelectCity}
        />
      ) : kind === 'planned' ? (
        <CityList
          label={t('lists.planned')}
          cities={data.planned}
          empty={t('lists.noPlanned')}
          onSelect={onSelectCity}
        />
      ) : (
        <CityList
          label={t('lists.wishlist')}
          cities={data.wishlist}
          empty={t('lists.noWishlist')}
          onSelect={onSelectCity}
        />
      )}
    </SubView>
  );
}

function ListsTitle() {
  const t = useTranslations('workspace.nav');
  return <>{t('lists')}</>;
}

interface SubViewProps {
  title: ReactNode;
  count?: number;
  /** A button at the right end of the header. */
  action?: ReactNode;
  onBack: () => void;
  children: ReactNode;
}

/** A list in place of the navigation, with the way back above it. */
function SubView({ title, count, action, onBack, children }: SubViewProps) {
  const t = useTranslations('workspace.nav');
  const large = useLargeNav();
  return (
    <div className={cn('flex min-h-0 flex-col', large ? 'gap-3' : 'gap-2')}>
      <div className="mt-1 flex items-center gap-2 border-b pr-2.5 pb-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label={t('back')}
          onClick={onBack}
          className={cn('text-muted-foreground', large ? 'size-11' : 'size-8')}
        >
          <ArrowLeft className={large ? 'size-5.5' : undefined} />
        </Button>
        <h3 className={cn('min-w-0 flex-1 truncate font-semibold', large && 'text-lg')}>{title}</h3>
        {count !== undefined && <NavCount count={count} />}
        {action}
      </div>
      <div className="px-0.5">{children}</div>
    </div>
  );
}

/** Lived-in mark, visits and rating of a visited city in the list. */
function VisitedDetails({ city }: { city: VisitedMapCity }) {
  const t = useTranslations('workspace.lists');
  // A lived-in city counts above any number of visits (BR-016).
  const facts = [
    city.livedIn && t('livedIn'),
    city.visitCount > 0 && t('visits', { count: city.visitCount }),
  ].filter(Boolean);
  return (
    <>
      <span className="shrink-0 text-xs text-muted-foreground">{facts.join(' · ')}</span>
      {city.rating !== null && (
        <RatingValue value={city.rating} className="min-w-8 px-1 py-0 text-xs" />
      )}
    </>
  );
}
