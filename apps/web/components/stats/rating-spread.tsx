import { ratingColor, ratingScaleValues, type StatsCity } from '@flanr/shared';
import { useFormatter, useTranslations } from 'next-intl';

/** How the user rated the cities of the period, as a bar per step of the scale in its colour. */
export function RatingSpread({ cities }: { cities: StatsCity[] }) {
  const t = useTranslations('stats.ratings');
  const format = useFormatter();
  if (cities.length === 0) return null;

  const counts = new Map<number, number>();
  let sum = 0;
  for (const { rating } of cities) {
    if (rating === null) continue;
    counts.set(rating, (counts.get(rating) ?? 0) + 1);
    sum += rating;
  }
  const rated = [...counts.values()].reduce((total, count) => total + count, 0);
  const peak = Math.max(1, ...counts.values());

  return (
    <section aria-labelledby="stats-ratings" className="flex max-w-3xl flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h2 id="stats-ratings" className="text-xl font-semibold tracking-tight">
          {t('title')}
        </h2>
        <p className="text-sm text-muted-foreground">
          {rated > 0
            ? t('summary', {
                rated,
                cities: cities.length,
                average: format.number(sum / rated, { maximumFractionDigits: 1 }),
              })
            : t('none')}
        </p>
      </div>
      {rated > 0 && (
        <div>
          <ul className="grid h-32 grid-cols-19 items-end gap-1 border-b border-foreground/20">
            {ratingScaleValues.map((value) => {
              const count = counts.get(value) ?? 0;
              const label = t('bar', { rating: format.number(value), count });
              return (
                <li key={value} title={label} className="flex h-full flex-col justify-end">
                  <span className="sr-only">{label}</span>
                  {count > 0 && (
                    <span
                      aria-hidden
                      className="rounded-t-[3px]"
                      style={{
                        height: `${Math.max(6, (count / peak) * 100)}%`,
                        backgroundColor: ratingColor(value),
                      }}
                    />
                  )}
                </li>
              );
            })}
          </ul>
          <div
            aria-hidden
            className="mt-1.5 grid grid-cols-19 gap-1 text-center text-xs text-muted-foreground tabular-nums"
          >
            {ratingScaleValues.map((value) => (
              <span key={value}>{Number.isInteger(value) ? value : ''}</span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
