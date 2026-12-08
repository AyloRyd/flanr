import type { CityDetails } from '@flanr/shared';
import { useFormatter, useTranslations } from 'next-intl';
import { PanelSection } from './panel-section';

interface Fact {
  key: string;
  label: string;
  value: string;
  note?: string;
}

/**
 * The facts of the city as tiles, apart from everything that people in Flanr add to it. A fact
 * that is not known is left out, and so is the block when none is (FR-CITY-001, FR-CITY-002).
 */
export function PanelFacts({ city }: { city: CityDetails }) {
  const t = useTranslations('city');
  const format = useFormatter();
  const number = (value: number) => format.number(value, { maximumFractionDigits: 0 });

  const facts: Fact[] = [];
  if (city.population !== null) {
    facts.push({
      key: 'population',
      label: t('population'),
      value: format.number(city.population, { notation: 'compact', maximumSignificantDigits: 3 }),
      ...(city.populationYear === null ? {} : { note: String(city.populationYear) }),
    });
  }
  if (city.areaKm2 !== null) {
    facts.push({
      key: 'area',
      label: t('area'),
      value: t('areaValue', { area: number(city.areaKm2) }),
      ...(city.population !== null && city.areaKm2 > 0
        ? { note: t('densityValue', { density: number(city.population / city.areaKm2) }) }
        : {}),
    });
  }
  if (city.elevationM !== null) {
    facts.push({
      key: 'elevation',
      label: t('elevation'),
      value: t('elevationValue', { elevation: number(city.elevationM) }),
    });
  }
  if (city.founded !== null) {
    facts.push({ key: 'founded', label: t('foundedShort'), value: String(city.founded) });
  }

  if (facts.length === 0) return null;
  return (
    <PanelSection title={t('facts')}>
      <dl className="grid grid-cols-2 gap-2">
        {facts.map((fact) => (
          <div key={fact.key} className="flex flex-col rounded-xl bg-secondary/60 px-3 py-2.5">
            <dt className="text-xs text-muted-foreground">{fact.label}</dt>
            <dd className="text-xl font-semibold tabular-nums">{fact.value}</dd>
            {fact.note && <dd className="text-xs text-muted-foreground">{fact.note}</dd>}
          </div>
        ))}
      </dl>
    </PanelSection>
  );
}
