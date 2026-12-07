'use client';

import type { CitySummary } from '@flanr/shared';
import { useEffect, useState } from 'react';
import { loadCityPreview } from '@/lib/fresh-actions';

/** The summary of a city: undefined while it loads or without a city, null if there is none. */
export function useCitySummary(cityId: number | null): CitySummary | null | undefined {
  const [loaded, setLoaded] = useState<{ cityId: number; city: CitySummary | null } | null>(null);

  useEffect(() => {
    if (cityId === null) return;
    let stale = false;
    loadCityPreview(cityId)
      .then((city) => {
        if (!stale) setLoaded({ cityId, city });
      })
      .catch(() => {
        if (!stale) setLoaded({ cityId, city: null });
      });
    return () => {
      stale = true;
    };
  }, [cityId]);

  return loaded?.cityId === cityId ? loaded.city : undefined;
}
