'use client';

import { boundaryMinZoom } from '@flanr/shared';
import type { CapitalStatus, MapCity, SettlementType, UserMap } from '@flanr/shared';
import type { Map as MapboxMap, MapMouseEvent, Popup } from 'mapbox-gl';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BaseMap, type InitialView } from '@/components/map/base-map';
import { CityCard, type CardCity } from '@/components/map/city-card';
import { useCityEmblems, useCitySummary } from '@/components/map/use-city-summary';
import {
  addCityLabels,
  addCityTiles,
  addHazeLayer,
  addUnvisitedLayer,
  addSelectionLayer,
  addVisitedLayer,
  clickableLayers,
  layerIds,
  outlineBoundaries,
  selectBoundary,
  setMarkedCities,
  showCityMarkers,
} from '@/components/map/flanr-layers';
import { useWorkspace } from '@/components/workspace/workspace-context';
import {
  boundaryZoom,
  boundsOf,
  unvisitedLayer,
  positionOf,
  visitedLayer,
  type Bounds,
} from '@/lib/map/layers';
import { markerScaleAt } from '@/lib/map/marker-scale';
import {
  coveredRoom,
  fitPadding,
  mapOverlaySelector,
  wideScreen,
  type Box,
} from '@/lib/map/panel-room';
import { forgetCamera, saveCamera, savedCamera, type SavedCamera } from '@/lib/map/saved-camera';
import type { MapPrefs } from '@/lib/map/view-prefs';

interface WorkspaceMapProps {
  /** The signed-in user's cities; null for a guest. */
  data: UserMap | null;
  prefs: MapPrefs;
  /** Gets the map once it is there, and null when it is gone. */
  onMap?: (map: MapboxMap | null) => void;
  className?: string;
}

const worldView: InitialView = { center: [10, 35], zoom: 1.5 };

/** The boxes of the marked elements over the map now, in pixels from its top left corner. */
function overlayBoxes(map: MapboxMap): Box[] {
  const origin = map.getContainer().getBoundingClientRect();
  return (
    [...document.querySelectorAll(mapOverlaySelector)]
      .map((element) => element.getBoundingClientRect())
      // Hidden ones, such as those of the other screen size, have no size.
      .filter((rect) => rect.width > 0 && rect.height > 0)
      .map((rect) => ({
        top: rect.top - origin.top,
        bottom: rect.bottom - origin.top,
        left: rect.left - origin.left,
        right: rect.right - origin.left,
      }))
  );
}

/** The part of the map that the city panel and the bars cover now. */
function mapRoom(map: MapboxMap) {
  const { clientWidth, clientHeight } = map.getContainer();
  return coveredRoom(clientWidth, clientHeight, overlayBoxes(map));
}

/** Room around a city the map fits: beside the panel on wide screens, above it on phones. */
function cityPadding(map: MapboxMap) {
  const { clientWidth, clientHeight } = map.getContainer();
  const margin = clientWidth >= wideScreen ? 80 : 24;
  return fitPadding(clientWidth, clientHeight, margin, overlayBoxes(map));
}

/**
 * Moves the map to a city, close enough to see its boundary (FR-MAP-004): the tiles have
 * boundaries only from a zoom on (FR-MAP-003). A map closer in keeps its zoom. The padding
 * stays on the map while the panel is open and is cleared when it closes (`clearPanelRoom`).
 */
function flyToCity(map: MapboxMap, position: [number, number], type: SettlementType) {
  map.flyTo({
    center: position,
    zoom: Math.max(map.getZoom(), boundaryZoom(type)),
    padding: mapRoom(map),
  });
}

/** Fits a city's boundary beside the city panel. */
function fitCity(map: MapboxMap, bounds: Bounds) {
  map.fitBounds(bounds, { padding: cityPadding(map), maxZoom: 12 });
}

/** Where the map is now, saved for the selected city. */
function cameraOf(map: MapboxMap, cityId: number): SavedCamera {
  const { lng, lat } = map.getCenter();
  const padding = map.getPadding();
  return {
    cityId,
    center: [lng, lat],
    zoom: map.getZoom(),
    bearing: map.getBearing(),
    pitch: map.getPitch(),
    padding: {
      top: padding.top ?? 0,
      bottom: padding.bottom ?? 0,
      left: padding.left ?? 0,
      right: padding.right ?? 0,
    },
  };
}

/** Gives the map its whole width back once the city panel has closed. */
function clearPanelRoom(map: MapboxMap) {
  map.easeTo({ padding: { top: 0, bottom: 0, left: 0, right: 0 } });
}

/**
 * The map of the workspace (FR-MAP-008): Flanr's city names to click (FR-MAP-003), the user's
 * cities in the chosen mode (FR-MAP-005, FR-MAP-006) and the selected city (FR-MAP-004).
 */
export function WorkspaceMap({ data, prefs, onMap, className }: WorkspaceMapProps) {
  const t = useTranslations('map');
  const router = useRouter();
  const { selection, select } = useWorkspace();
  const [map, setMap] = useState<MapboxMap | null>(null);
  const pathname = usePathname();
  // Back from the city page, the map starts where it was and does not move to the city again.
  const [restored] = useState(() => {
    const cityId = Number(/^\/map\/cities\/(\d+)$/.exec(pathname)?.[1]);
    return Number.isSafeInteger(cityId) ? savedCamera(cityId) : null;
  });
  const handOver = useCallback(
    (next: MapboxMap | null) => {
      setMap(next);
      onMap?.(next);
    },
    [onMap],
  );

  const shownCities = useMemo(
    () => (prefs.visited ? (data?.visited ?? []) : []),
    [data, prefs.visited],
  );
  const visited = useMemo(
    () =>
      visitedLayer(prefs.mode, shownCities, {
        values: prefs.values,
        small: prefs.smallMarkers,
      }),
    [prefs.mode, prefs.values, prefs.smallMarkers, shownCities],
  );
  const unvisited = useMemo(
    () =>
      unvisitedLayer(
        { planned: data?.planned ?? [], wishlist: data?.wishlist ?? [] },
        { small: prefs.smallMarkers },
      ),
    [data, prefs.smallMarkers],
  );
  const shownUnvisited = useMemo(
    () => ({ planned: prefs.planned, wishlist: prefs.wishlist }),
    [prefs.planned, prefs.wishlist],
  );
  const marked = useMemo(
    () =>
      [
        ...shownCities,
        ...(prefs.planned ? (data?.planned ?? []) : []),
        ...(prefs.wishlist ? (data?.wishlist ?? []) : []),
      ].map((city) => city.cityId),
    [shownCities, data, prefs.planned, prefs.wishlist],
  );
  const outlined = useMemo(
    () => (prefs.boundaries ? shownCities.map((city) => city.cityId) : []),
    [shownCities, prefs.boundaries],
  );
  const selectedPosition = selection?.position ?? null;
  const selectedId = selection?.cityId ?? null;
  const selectedBoundary = selection?.boundary ?? null;

  /**
   * The boundaries the map shows now: the selected one and the outlined ones. Kept apart from
   * the state, so that the map clears exactly what it highlighted, also when the highlight came
   * with the style.
   */
  const highlighted = useRef<{ selected: number | null; outlined: number[] }>({
    selected: null,
    outlined: [],
  });

  const current = useRef({
    visited,
    unvisited,
    shownUnvisited,
    marked,
    outlined,
    prefs,
    selectedPosition,
    selectedId,
    selectedBoundary,
  });
  useEffect(() => {
    current.current = {
      visited,
      unvisited,
      shownUnvisited,
      marked,
      outlined,
      prefs,
      selectedPosition,
      selectedId,
      selectedBoundary,
    };
  });
  const onStyleLoad = useCallback((target: MapboxMap) => {
    const now = current.current;
    addCityTiles(target);
    addHazeLayer(target, now.selectedBoundary);
    showCityMarkers(target, now.prefs.cityMarkers);
    addUnvisitedLayer(target, now.unvisited, now.shownUnvisited);
    addVisitedLayer(target, now.visited);
    addCityLabels(target, now.marked);
    addSelectionLayer(target, now.selectedPosition);
    // A new style starts without any highlight.
    selectBoundary(target, now.selectedId, null);
    outlineBoundaries(target, now.outlined, []);
    highlighted.current = { selected: now.selectedId, outlined: now.outlined };
  }, []);

  useEffect(() => {
    if (!map?.getSource(layerIds.visited)) return;
    addVisitedLayer(map, visited);
  }, [map, visited]);

  useEffect(() => {
    if (map?.getSource(layerIds.unvisited)) addUnvisitedLayer(map, unvisited, shownUnvisited);
  }, [map, unvisited, shownUnvisited]);

  useEffect(() => {
    if (map) setMarkedCities(map, marked);
  }, [map, marked]);

  useEffect(() => {
    if (map) showCityMarkers(map, prefs.cityMarkers);
  }, [map, prefs.cityMarkers]);

  // Before the style has loaded there is nothing to change; onStyleLoad starts from the state.
  useEffect(() => {
    if (!map?.getSource(layerIds.selection)) return;
    addSelectionLayer(map, selectedPosition);
    selectBoundary(map, selectedId, highlighted.current.selected);
    highlighted.current.selected = selectedId;
  }, [map, selectedId, selectedPosition]);

  useEffect(() => {
    if (map?.getSource(layerIds.haze)) addHazeLayer(map, selectedBoundary);
  }, [map, selectedBoundary]);

  useEffect(() => {
    if (!map?.getSource(layerIds.selection)) return;
    outlineBoundaries(map, outlined, highlighted.current.outlined);
    highlighted.current.outlined = outlined;
  }, [map, outlined]);

  // The map moves to a selected city once, and fits its boundary when the panel has it.
  const moved = useRef<{ cityId: number; fitted: boolean } | null>(
    restored && { cityId: restored.cityId, fitted: true },
  );
  useEffect(() => {
    if (!map) return;
    if (!selection) {
      if (moved.current) clearPanelRoom(map);
      moved.current = null;
      return;
    }
    const { cityId, bounds, position, settlementType } = selection;
    const done = moved.current?.cityId === cityId ? moved.current : null;
    if (bounds) {
      if (done?.fitted) return;
      fitCity(map, bounds);
      moved.current = { cityId, fitted: true };
    } else if (!done && position && settlementType) {
      flyToCity(map, position, settlementType);
      moved.current = { cityId, fitted: false };
    }
  }, [map, selection]);

  // Where the map is while a city is selected, for the way back from the city page.
  const selectedCity = selection?.cityId ?? null;
  useEffect(() => {
    if (!map) return;
    if (selectedCity === null) {
      forgetCamera();
      return;
    }
    const save = () => saveCamera(cameraOf(map, selectedCity));
    save();
    map.on('moveend', save);
    return () => {
      map.off('moveend', save);
    };
  }, [map, selectedCity]);

  // A click selects the topmost city under it, from any of Flanr's layers (FR-MAP-003).
  useEffect(() => {
    if (!map) return;
    const near = ({ point }: MapMouseEvent) => {
      const layers = clickableLayers.filter((id) => map.getLayer(id));
      const box: [[number, number], [number, number]] = [
        [point.x - 4, point.y - 4],
        [point.x + 4, point.y + 4],
      ];
      const found = layers.length > 0 ? map.queryRenderedFeatures(box, { layers }) : [];
      // A boundary larger than a marker comes before the zoom of its type, but only to be
      // outlined: a click in the empty land of a far-out map would otherwise pick a village.
      return found.filter(
        (feature) =>
          feature.layer?.id !== layerIds.boundaryFill ||
          boundaryMinZoom[feature.properties?.type as SettlementType] <= map.getZoom(),
      );
    };
    const onClick = (event: MapMouseEvent) => {
      const [feature] = near(event);
      const properties = feature?.properties ?? {};
      const cityId = Number(properties.cityId ?? feature?.id);
      if (!feature || !Number.isSafeInteger(cityId)) return;
      const position =
        feature.geometry.type === 'Point'
          ? (feature.geometry.coordinates.slice(0, 2) as [number, number])
          : null;
      const settlementType = (properties.settlementType ??
        properties.type ??
        null) as SettlementType | null;
      // A click moves the map again, also to the city already selected.
      moved.current = null;
      if (!position && settlementType) {
        // A click inside a boundary: the map heads there until the panel has the boundary.
        flyToCity(map, [event.lngLat.lng, event.lngLat.lat], settlementType);
        moved.current = { cityId, fitted: false };
      }
      select({ cityId, position, settlementType, bounds: null });
      router.push(`/map/cities/${cityId}`);
    };
    const onMove = (event: MapMouseEvent) => {
      map.getCanvas().style.cursor = near(event).length > 0 ? 'pointer' : '';
    };
    map.on('click', onClick);
    map.on('mousemove', onMove);
    return () => {
      map.off('click', onClick);
      map.off('mousemove', onMove);
    };
  }, [map, router, select]);

  const { card, comingId } = useCityCard(map);
  // The card's data loads from the moment the pointer rests on a city, before the card shows.
  const cardId = card?.cityId ?? comingId;
  const ownCity =
    cardId !== null &&
    [...(data?.visited ?? []), ...(data?.planned ?? []), ...(data?.wishlist ?? [])].find(
      (city) => city.cityId === cardId,
    );
  // Other cities have only their name, type and capital status in the tiles.
  const summary = useCitySummary(cardId !== null && !ownCity ? cardId : null);
  const emblems = useCityEmblems(cardId);
  const cardCity = card && cardCityOf(card.tile, ownCity || null, summary, emblems);

  const initialView = useMemo((): InitialView => {
    if (restored) return restored;
    const bounds = boundsOf((data?.visited ?? []).map(positionOf));
    return bounds ? { bounds, maxZoom: 5 } : worldView;
    // Only the first view counts; the map does not jump when the data changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <BaseMap
        label={t('label')}
        initialView={initialView}
        onStyleLoad={onStyleLoad}
        onMap={handOver}
        baseStyle={prefs.baseStyle}
        projection={prefs.projection}
        mapLook={{ light: prefs.mapLight, palette: prefs.mapPalette }}
        ownCityNames
        className={className}
      />
      {card &&
        cardCity &&
        createPortal(<CityCard key={card.cityId} city={cardCity} />, card.element)}
    </>
  );
}

/** What the map itself knows of a city under the pointer, from its marker or its tile. */
interface MapFeatureCity {
  name: string;
  settlementType: SettlementType;
  capitalStatus: CapitalStatus;
}

interface CardState {
  cityId: number;
  tile: MapFeatureCity;
  /** The element of the map's popup that the card is drawn into. */
  element: HTMLElement;
}

/** The card's city: the user's own data when it is in their lists, else the tile and summary. */
function cardCityOf(
  tile: MapFeatureCity,
  own: MapCity | null | undefined,
  summary: ReturnType<typeof useCitySummary>,
  emblems: ReturnType<typeof useCityEmblems>,
): CardCity {
  if (own) {
    const place = { countryName: own.countryName, regionName: own.regionName };
    return { ...own, place, emblems };
  }
  return {
    ...tile,
    place: summary && { countryName: summary.country.name, regionName: summary.region },
    emblems,
  };
}

const capitalStatuses: readonly string[] = [
  'none',
  'national',
  'regional',
] satisfies CapitalStatus[];

/** Layers whose features are the points of cities, which a right click opens the card of. */
const cardLayers = [
  layerIds.visitedNames,
  layerIds.unvisitedNames,
  layerIds.visited,
  layerIds.unvisited,
  layerIds.cityLabels,
  layerIds.cityPoints,
];

/** The size of a city's dot without a marker, around which the card keeps its distance. */
const dotSize = 4;

/** Space between a marker and the tip of the card's tail, which is about 6 pixels long. */
const cardGap = 10;

/** How long the pointer rests on a city before its card shows, in milliseconds. */
const hoverDelay = 1000;

/** A city under the pointer, with what its card needs. */
interface PointedCity {
  cityId: number;
  tile: MapFeatureCity;
  /** The radius of its marker or dot, which the card keeps its distance from. */
  size: number;
  position: [number, number];
}

/** The city whose marker, name or dot is at a point of the map, if any. */
function cityAt(map: MapboxMap, point: MapMouseEvent['point']): PointedCity | null {
  const layers = cardLayers.filter((id) => map.getLayer(id));
  const [feature] = layers.length > 0 ? map.queryRenderedFeatures(point, { layers }) : [];
  const properties = feature?.properties ?? {};
  const cityId = Number(properties.cityId ?? feature?.id);
  if (feature?.geometry.type !== 'Point' || !Number.isSafeInteger(cityId)) return null;
  const capital = String(properties.capital ?? 'none');
  return {
    cityId,
    tile: {
      name: String(properties.name ?? ''),
      settlementType: (properties.settlementType ?? properties.type) as SettlementType,
      capitalStatus: (capitalStatuses.includes(capital) ? capital : 'none') as CapitalStatus,
    },
    size:
      properties.radius === undefined
        ? dotSize
        : Number(properties.radius) + Number(properties.strokeWidth ?? 0),
    position: feature.geometry.coordinates.slice(0, 2) as [number, number],
  };
}

/**
 * The card of a city (§6.1), which shows for a right click on the city's marker, name or dot, or
 * when the pointer rests on one of them for `hoverDelay`, so that moving the pointer across the
 * map does not flash cards. The card lies in a Mapbox popup, which the map moves in step with
 * the markers. A card from a right click stays until a click, Escape, a right click on the same
 * city or beside the cities; one from resting the pointer goes when the pointer leaves the city.
 * `comingId` is the city the pointer rests on before its card shows, so that its data can load.
 */
function useCityCard(map: MapboxMap | null): { card: CardState | null; comingId: number | null } {
  const [card, setCard] = useState<CardState | null>(null);
  const [comingId, setComingId] = useState<number | null>(null);

  useEffect(() => {
    if (!map) return;
    const element = document.createElement('div');
    let open: { cityId: number; size: number; popup: Popup; byHover: boolean } | null = null;
    let coming: { cityId: number; timer: number } | null = null;
    let gone = false;

    const offset = (size: number) => size * markerScaleAt(map.getZoom()) + cardGap;
    const close = () => {
      open?.popup.remove();
      open = null;
      setCard(null);
    };
    const stopComing = () => {
      if (coming) window.clearTimeout(coming.timer);
      coming = null;
      setComingId(null);
    };
    const show = async (city: PointedCity, byHover: boolean) => {
      const { default: mapboxgl } = await import('mapbox-gl');
      if (gone) return;
      open?.popup.remove();
      const popup = new mapboxgl.Popup({
        className: 'city-card',
        closeButton: false,
        closeOnClick: false,
        focusAfterOpen: false,
        maxWidth: '20rem',
        offset: offset(city.size),
      })
        .setLngLat(city.position)
        .setDOMContent(element)
        .addTo(map);
      open = { cityId: city.cityId, size: city.size, popup, byHover };
      setCard({ cityId: city.cityId, tile: city.tile, element });
    };

    const onContextMenu = ({ point, originalEvent }: MapMouseEvent) => {
      stopComing();
      const city = cityAt(map, point);
      if (!city) return close();
      // The card takes the place of the browser's menu on a city.
      originalEvent.preventDefault();
      if (open?.cityId === city.cityId && !open.byHover) return close();
      void show(city, false);
    };
    const onMove = ({ point, originalEvent }: MapMouseEvent) => {
      // A drag pans the map; only a pointer at rest opens a card.
      const city = originalEvent.buttons === 0 ? cityAt(map, point) : null;
      if (city?.cityId === coming?.cityId || (city && city.cityId === open?.cityId)) return;
      stopComing();
      if (open?.byHover) close();
      if (!city) return;
      coming = {
        cityId: city.cityId,
        timer: window.setTimeout(() => void show(city, true), hoverDelay),
      };
      setComingId(city.cityId);
    };
    const onLeave = () => {
      stopComing();
      if (open?.byHover) close();
    };
    const onClick = () => {
      stopComing();
      close();
    };
    // The markers grow with the zoom, and the card keeps its distance.
    const onZoom = () => open?.popup.setOffset(offset(open.size));
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    map.on('contextmenu', onContextMenu);
    map.on('mousemove', onMove);
    map.on('mouseout', onLeave);
    map.on('movestart', stopComing);
    map.on('zoom', onZoom);
    map.on('click', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      gone = true;
      if (coming) window.clearTimeout(coming.timer);
      open?.popup.remove();
      map.off('contextmenu', onContextMenu);
      map.off('mousemove', onMove);
      map.off('mouseout', onLeave);
      map.off('movestart', stopComing);
      map.off('zoom', onZoom);
      map.off('click', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [map]);

  return { card, comingId };
}
