import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CityPanel } from '@/components/workspace/city-panel';
import { loadCity, loadOwnData } from '@/lib/city-page';

interface CityPanelPageProps {
  params: Promise<{ cityId: string }>;
}

/**
 * Not indexed: the city page is the one page of a city that search engines see
 * (NFR-SEO-003).
 */
export async function generateMetadata({ params }: CityPanelPageProps): Promise<Metadata> {
  const loaded = await loadCity((await params).cityId);
  if (!loaded) return {};
  return {
    title: loaded.city.name,
    robots: { index: false },
    alternates: { canonical: `/cities/${loaded.city.id}` },
  };
}

/** The map with the city panel of one city open (FR-MAP-004). */
export default async function CityPanelPage({ params }: CityPanelPageProps) {
  const { cityId } = await params;
  const loading = loadOwnData(Number(cityId));
  // Without the city the page is not found, whatever became of the user's data for it.
  loading.catch(() => {});
  const loaded = await loadCity(cityId);
  if (!loaded) notFound();
  return <CityPanel city={loaded.city} rating={loaded.rating} own={await loading} />;
}
