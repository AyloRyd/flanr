import { House } from 'lucide-react';
import { useTranslations } from 'next-intl';

/** Marks a city or a country first visited in the period. */
export function NewBadge() {
  const t = useTranslations('stats.places');
  return (
    <span className="shrink-0 rounded-md border border-visits-3/40 px-1.5 py-px text-xs font-medium text-visits-3">
      {t('new')}
    </span>
  );
}

/** Marks a city the user lived in, which stands above any number of visits (BR-016). */
export function LivedBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-lived/10 px-1.5 py-0.5 text-xs font-medium text-lived">
      <House aria-hidden className="size-3" />
      {label}
    </span>
  );
}
