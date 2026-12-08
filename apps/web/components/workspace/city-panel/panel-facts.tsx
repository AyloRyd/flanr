import type { CityDetails } from '@flanr/shared';
import { useFormatter, useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { PanelSection } from './panel-section';

interface Fact {
  key: string;
  label: string;
  /** Null when the fact is not known. */
  value: string | null;
  note?: string;
}

/**
 * The facts of the city, apart from everything that people in Flanr add to it: population and
 * density, area and elevation, the founding year and the first written record, as tiles. All are
 * always there, so that the block keeps its shape; a fact that is not known
 * says so in its place (FR-CITY-001, FR-CITY-002).
 */
export function PanelFacts({ city }: { city: CityDetails }) {
  const t = useTranslations('city');
  const format = useFormatter();
  const number = (value: number) => format.number(value, { maximumFractionDigits: 0 });

  const facts: Fact[] = [
    {
      key: 'population',
      label: t('population'),
      value:
        city.population === null
          ? null
          : format.number(city.population, { notation: 'compact', maximumSignificantDigits: 3 }),
      ...(city.population !== null && city.populationYear !== null
        ? { note: String(city.populationYear) }
        : {}),
    },
    {
      key: 'density',
      label: t('density'),
      value:
        city.population !== null && city.areaKm2
          ? t('densityValue', { density: number(city.population / city.areaKm2) })
          : null,
    },
    {
      key: 'area',
      label: t('area'),
      value: city.areaKm2 === null ? null : t('areaValue', { area: number(city.areaKm2) }),
    },
    {
      key: 'elevation',
      label: t('elevation'),
      value:
        city.elevationM === null
          ? null
          : t('elevationValue', { elevation: number(city.elevationM) }),
    },
    {
      key: 'founded',
      label: t('foundedShort'),
      value: city.founded === null ? null : yearText(city.founded, t),
    },
    {
      key: 'firstMentioned',
      label: t('firstMentioned'),
      value: city.firstMentioned === null ? null : yearText(city.firstMentioned, t),
    },
  ];

  return (
    <PanelSection title={t('facts')}>
      <dl className="grid grid-cols-2 gap-2">
        {facts.map((fact) => (
          <div
            key={fact.key}
            className={cn(
              'flex flex-col rounded-xl px-3 py-2',
              fact.value === null ? 'border border-dashed' : 'bg-secondary/60',
            )}
          >
            <dt className="text-xs text-muted-foreground">{fact.label}</dt>
            {fact.value === null ? (
              <dd className="text-sm text-muted-foreground">{t('factUnknown')}</dd>
            ) : (
              <>
                <dd className="text-lg font-semibold tabular-nums">{fact.value}</dd>
                {fact.note && <dd className="text-xs text-muted-foreground">{fact.note}</dd>}
              </>
            )}
          </div>
        ))}
      </dl>
    </PanelSection>
  );
}

/** A year, with BCE for the years before the common era, which Wikidata stores as negative. */
function yearText(year: number, t: ReturnType<typeof useTranslations<'city'>>): string {
  return year < 0 ? t('yearBce', { year: String(-year) }) : String(year);
}
