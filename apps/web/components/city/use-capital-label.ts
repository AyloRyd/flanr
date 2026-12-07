import type { CapitalStatus } from '@flanr/shared';
import { useTranslations } from 'next-intl';

/**
 * What a city is the capital of, as the city page and the card on the map name it; null if it
 * is no capital, or a regional one without a known region.
 */
export function useCapitalLabel(
  status: CapitalStatus,
  countryName: string,
  regionName: string | null,
): string | null {
  const t = useTranslations('city.capital');
  if (status === 'national') return t('national', { country: countryName });
  if (status === 'regional' && regionName) return t('regional', { region: regionName });
  return null;
}
