'use client';

import type { CitySummary } from '@flanr/shared';
import { useEffect, useState } from 'react';
import { loadCityEmblems, loadCityPreview } from '@/lib/fresh-actions';
import type { CityEmblemImages } from '@/lib/map-actions';

/** The summary of a city: undefined while it loads or without a city, null if there is none. */
export function useCitySummary(cityId: number | null): CitySummary | null | undefined {
  return useCityData(cityId, loadCityPreview);
}

/** The flag and coat of arms of a city, as `useCitySummary` loads its summary. */
export function useCityEmblems(cityId: number | null): CityEmblemImages | null | undefined {
  return useCityData(cityId, loadCityEmblems);
}

/** What `load` gives for a city: undefined while it loads or without a city, null if none. */
function useCityData<T>(
  cityId: number | null,
  load: (cityId: number) => Promise<T | null>,
): T | null | undefined {
  const [loaded, setLoaded] = useState<{ cityId: number; data: T | null } | null>(null);

  useEffect(() => {
    if (cityId === null) return;
    let stale = false;
    load(cityId)
      .then((data) => {
        if (!stale) setLoaded({ cityId, data });
      })
      .catch(() => {
        if (!stale) setLoaded({ cityId, data: null });
      });
    return () => {
      stale = true;
    };
  }, [cityId, load]);

  return loaded?.cityId === cityId ? loaded.data : undefined;
}
