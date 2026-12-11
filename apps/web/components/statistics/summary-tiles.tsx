'use client';

import type { UserStatistics } from '@flanr/shared';
import { CalendarDays, Earth, House, MapPin, Route, type LucideIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';

interface Tile {
  key: string;
  icon: LucideIcon;
  label: string;
  value: number;
  note?: string;
}

/** The numbers of the period: cities, countries, visits, travel days and lived-in cities (FR-STAT-001). */
export function SummaryTiles({ summary }: { summary: UserStatistics['summary'] }) {
  const t = useTranslations('statistics.summary');
  const format = useFormatter();
  const tiles: Tile[] = [
    { key: 'cities', icon: MapPin, label: t('cities'), value: summary.cities },
    { key: 'countries', icon: Earth, label: t('countries'), value: summary.countries },
    { key: 'visits', icon: Route, label: t('visits'), value: summary.visits },
    {
      key: 'travelDays',
      icon: CalendarDays,
      label: t('travelDays'),
      value: summary.travelDays,
      note: t('travelDaysNote'),
    },
  ];
  if (summary.livedInCities !== null) {
    tiles.push({
      key: 'livedIn',
      icon: House,
      label: t('livedIn'),
      value: summary.livedInCities,
      note: t('livedInNote'),
    });
  }

  return (
    <dl aria-label={t('label')} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {tiles.map(({ key, icon: Icon, label, value, note }) => (
        <div key={key} className="flex flex-col gap-1 rounded-xl border bg-card p-4" title={note}>
          <dt className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Icon aria-hidden className="size-4" />
            {label}
          </dt>
          <dd className="text-3xl font-semibold tabular-nums">{format.number(value)}</dd>
        </div>
      ))}
    </dl>
  );
}
