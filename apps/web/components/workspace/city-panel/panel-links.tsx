import type { CityDetails } from '@flanr/shared';
import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCityLinks } from '@/components/city/city-links';
import { PanelSection } from './panel-section';

/** Wikipedia, the official website and the city in other map services, as chips (FR-CITY-009). */
export function PanelLinks({ city }: { city: CityDetails }) {
  const t = useTranslations('city');
  const links = useCityLinks(city);

  return (
    <PanelSection title={t('links')}>
      <ul className="flex flex-wrap gap-2">
        {links.map((link) => (
          <li key={link.key}>
            <a
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm hover:bg-secondary"
            >
              {link.label}
              <ArrowUpRight aria-hidden className="size-3.5 text-muted-foreground" />
            </a>
          </li>
        ))}
      </ul>
    </PanelSection>
  );
}
