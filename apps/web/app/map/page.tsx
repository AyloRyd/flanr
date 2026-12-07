import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { MapSelection } from '@/components/workspace/map-selection';

/**
 * Here and not in the layout: a title in the layout would take the place of the app's title
 * template for the city panels below it, which have the city's name (§6.1).
 */
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('workspace');
  return { title: t('title') };
}

/** The map without a city panel; it clears a selection left from a closed panel. */
export default function MapPage() {
  return <MapSelection city={null} />;
}
