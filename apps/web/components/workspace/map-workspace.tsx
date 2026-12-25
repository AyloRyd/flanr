'use client';

import type { CitySummary, MapCity, UserMap } from '@flanr/shared';
import type { Map as MapboxMap } from 'mapbox-gl';
import { PanelLeft } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type ReactNode,
} from 'react';
import { AccountButton, AccountScreen } from '@/components/workspace/account-screen';
import { NorthButton } from '@/components/map/north-button';
import { useMovingMark } from '@/components/map/use-moving-mark';
import { ZoomButtons } from '@/components/map/zoom-buttons';
import { Button } from '@/components/ui/button';
import { OpeningPanel, type OpeningCity } from '@/components/workspace/city-panel/opening-panel';
import { CityControls, MapLookControls } from '@/components/workspace/map-controls';
import { MapSearch } from '@/components/workspace/map-search';
import { PhoneTabBar, type PhoneTab } from '@/components/workspace/phone-tabs';
import { useSignIn } from '@/components/use-sign-in';
import { Sidebar } from '@/components/workspace/sidebar/sidebar';
import type { MapList } from '@/components/workspace/sidebar/sidebar-nav';
import {
  WorkspaceContext,
  type Selection,
  type Workspace,
} from '@/components/workspace/workspace-context';
import { WorkspaceMap } from '@/components/workspace/workspace-map';
import { positionOf } from '@/lib/map/layers';
import { mapOverlay } from '@/lib/map/panel-room';
import { readMapPrefs, type MapPrefs } from '@/lib/map/view-prefs';
import { cn } from '@/lib/utils';

const prefsKey = 'flanr.map';

/** Listeners of the stored preferences, and the value kept when the browser blocks storage. */
const prefsListeners = new Set<() => void>();
let prefsInMemory: string | null = null;

function subscribePrefs(listener: () => void): () => void {
  prefsListeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    prefsListeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function storedPrefs(): string | null {
  try {
    return window.localStorage.getItem(prefsKey) ?? prefsInMemory;
  } catch {
    return prefsInMemory;
  }
}

/**
 * The map preferences of this browser (FR-MAP-008). The server and the first render use the
 * defaults, so that the markup matches; the stored ones follow right after.
 */
function useMapPrefs(): [MapPrefs, (change: Partial<MapPrefs>) => void] {
  const stored = useSyncExternalStore(subscribePrefs, storedPrefs, () => null);
  const prefs = useMemo(() => readMapPrefs(stored), [stored]);
  const change = useCallback((update: Partial<MapPrefs>) => {
    const next = JSON.stringify({ ...readMapPrefs(storedPrefs()), ...update });
    prefsInMemory = next;
    try {
      window.localStorage.setItem(prefsKey, next);
    } catch {
      // Not remembered beyond this page, but still applied.
    }
    for (const listener of prefsListeners) listener();
  }, []);
  return [prefs, change];
}

/**
 * The account screen of phones. It opens as a step in the browser's history, so that going back
 * closes it, as on common map services.
 */
function useAccountScreen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onBack = () => setOpen(false);
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  }, [open]);

  return {
    open,
    show: () => {
      // The same address and router state: only a step to go back from.
      window.history.pushState(window.history.state, '');
      setOpen(true);
    },
    /** Closes it for a page that takes its place in the history. */
    leave: () => setOpen(false),
  };
}

interface MapWorkspaceProps {
  /** The signed-in user's cities; null for a guest. */
  data: UserMap | null;
  /** The city panel, when the URL names a city. */
  children: ReactNode;
}

/**
 * The map as the main screen and the user's workspace (FR-MAP-008, SRS §6.1): the full-screen
 * map, the button of the left panel and the search bar at the top left, the account, the map
 * controls and the compass at the top right, and the city panel on the right that the pages
 * under /map render.
 */
export function MapWorkspace({ data, children }: MapWorkspaceProps) {
  const t = useTranslations('workspace');
  const router = useRouter();
  const pathname = usePathname();
  const [prefs, changePrefs] = useMapPrefs();
  const [leftOpen, setLeftOpen] = useState(false);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [map, setMap] = useState<MapboxMap | null>(null);
  const main = useRef<HTMLElement>(null);
  useMovingMark(map, main);

  const select = useCallback((next: Selection | null) => {
    setSelection((before) => {
      // A city picked again keeps what its panel reported, which comes only once.
      if (next && before?.cityId === next.cityId) {
        return {
          ...next,
          position: next.position ?? before.position,
          bounds: next.bounds ?? before.bounds,
        };
      }
      return next;
    });
  }, []);

  // The panel of a city opens with the click and fills once its page has loaded: until then the
  // page before it is still there, below.
  const [isLoading, startLoading] = useTransition();
  const [opening, setOpening] = useState<OpeningCity | null>(null);
  const openCity = useCallback(
    (next: Selection, name: string | null, { replace = false } = {}) => {
      const page = `/map/cities/${next.cityId}`;
      select(next);
      setOpening({ cityId: next.cityId, name, settlementType: next.settlementType });
      startLoading(() => (replace ? router.replace(page) : router.push(page)));
    },
    [router, select],
  );
  const openingCity =
    isLoading && opening && pathname !== `/map/cities/${opening.cityId}` ? opening : null;
  const panelOpen = openingCity !== null || pathname.startsWith('/map/cities/');

  const workspace = useMemo<Workspace>(
    () => ({
      selection,
      select,
      openCity,
      showOnMap: (list) => changePrefs({ [list]: true }),
    }),
    [selection, select, openCity, changePrefs],
  );

  const account = useAccountScreen();
  const signIn = useSignIn();
  // The Saved and Profile tabs have nothing to open yet; a guest goes to sign in (FR-AUTH-002).
  const showTab = (tab: PhoneTab) => {
    if (tab !== 'map' && !data) signIn();
  };

  const openListedCity = (city: MapCity) => {
    // From the account screen of a phone the city takes the screen's place in the history.
    if (account.open) account.leave();
    openCity(
      {
        cityId: city.cityId,
        position: positionOf(city),
        settlementType: city.settlementType,
        bounds: null,
      },
      city.name,
      { replace: account.open },
    );
  };

  // A found city, or one of a custom list, has no position; the map moves once its panel has
  // the boundary.
  const openFoundCity = (city: CitySummary) => {
    openCity(
      { cityId: city.id, position: null, settlementType: city.settlementType, bounds: null },
      city.name,
    );
  };

  const navProps = {
    data,
    onMap: { visited: prefs.visited, planned: prefs.planned, wishlist: prefs.wishlist },
    onOnMapChange: (list: MapList, shown: boolean) => changePrefs({ [list]: shown }),
    onSelectCity: openListedCity,
    onSelectListCity: (city: CitySummary) => {
      if (account.open) account.leave();
      openFoundCity(city);
    },
  };

  return (
    <WorkspaceContext.Provider value={workspace}>
      <main
        id="main"
        ref={main}
        // Moves the map's folded attribution beside the open city panel, as the zoom buttons.
        data-city-panel={panelOpen || undefined}
        // Moves the map's logo and attribution above the bottom bar of phones.
        data-phone-tabs={!panelOpen || undefined}
        className="relative h-svh w-full overflow-hidden"
      >
        <h1 className="sr-only">{t('title')}</h1>
        <WorkspaceMap data={data} prefs={prefs} onMap={setMap} className="absolute inset-0" />

        {/* The map runs under a phone's system bars in the Android app (apps/android), and the
            bars and buttons over it keep clear of them; in a browser the insets are zero. */}
        <div className="pointer-events-none absolute top-(--inset-top) right-(--inset-right) bottom-(--inset-bottom) left-(--inset-left) *:pointer-events-auto">
          {/* The search bar, across the top on phones with the account button, as on common map
            services, and after the button of the left panel on wide screens, beside the panel
            while it is open. Its results lie above the panels. */}
          <div
            {...mapOverlay}
            className={cn(
              // As tall as the head of the left panel holds its name and cross, so that their middles
              // are in line on wide screens.
              'absolute inset-x-3 top-3 z-40 flex h-[3.375rem] items-center gap-1 rounded-full border bg-background/95 p-1 pl-3 shadow-md backdrop-blur transition-shadow has-[input:focus]:border-primary has-[input:focus]:shadow-[0_0_0_1px_var(--primary),0_0_14px_3px_color-mix(in_oklch,var(--primary)_45%,transparent)] sm:right-auto sm:z-20 sm:h-[3.625rem] sm:w-[24rem] sm:gap-2 sm:rounded-2xl sm:p-1.5 sm:pr-4',
              // Beside the open left panel, which runs from the top, and narrower where the
              // buttons at the top right leave less room.
              leftOpen && 'sm:left-[19.5rem] sm:w-[min(24rem,calc(100vw-19.5rem-4.5rem))]',
            )}
          >
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('toggleLeftPanel')}
              aria-expanded={leftOpen}
              onClick={() => setLeftOpen(!leftOpen)}
              className="hidden rounded-xl sm:inline-flex sm:size-10"
            >
              <PanelLeft className="size-4.5" />
            </Button>
            <span aria-hidden className="hidden h-6 w-px shrink-0 bg-border sm:block" />
            <MapSearch onSelectCity={openFoundCity} className="flex-1" />
            <AccountButton onClick={account.show} className="sm:hidden" />
          </div>

          {/* Wide screens only: phones have the bottom bar. */}
          {leftOpen && (
            <div
              {...mapOverlay}
              className="absolute top-3 bottom-3 left-3 z-20 hidden w-[18rem] sm:flex"
            >
              <Sidebar {...navProps} onClose={() => setLeftOpen(false)} className="flex-1" />
            </div>
          )}

          {/* Below the search bar on phones. Beside the city panel
            while it is open on wide screens; on phones the panel opens from the bottom. */}
          <div
            {...mapOverlay}
            className={cn(
              'absolute top-[4.5rem] right-3 z-20 flex flex-col items-end gap-2 sm:top-3',
              panelOpen && 'sm:right-[27.75rem]',
            )}
          >
            {/* Which cities the map shows, then how the map itself looks, for whatever it shows. */}
            <CityControls data={data} prefs={prefs} onChange={changePrefs} />
            <MapLookControls prefs={prefs} onChange={changePrefs} />
            <NorthButton map={map} />
          </div>

          {/* At the bottom right above the map's folded attribution, centred under the buttons at the
            top right: 8 px narrower than they are, so 4 px further from the edge. */}
          <div
            {...mapOverlay}
            className={cn(
              'absolute right-4 bottom-[2.625rem] z-20',
              // Above the bottom bar of phones, which the city panel covers.
              !panelOpen && 'max-sm:bottom-[calc(2.625rem+4.625rem)]',
              panelOpen && 'sm:right-[calc(27.75rem+4px)]',
            )}
          >
            <ZoomButtons map={map} />
          </div>

          {children}
          {openingCity && (
            <OpeningPanel
              city={openingCity}
              onClose={() => {
                setOpening(null);
                select(null);
              }}
            />
          )}
        </div>

        {/* The city panel of phones opens from the bottom over where the bar would be. */}
        {account.open && <AccountScreen {...navProps} onLeave={account.leave} />}
        {/* Not over the account screen, which takes the whole screen. */}
        {!panelOpen && !account.open && <PhoneTabBar tab="map" onChange={showTab} />}
      </main>
    </WorkspaceContext.Provider>
  );
}
