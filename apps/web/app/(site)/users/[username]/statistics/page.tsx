import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { StatisticsView } from '@/components/statistics/statistics-view';
import { isOwnProfile, loadProfile, loadStatistics, loadViewer } from '@/lib/profile';
import { periodFromSearchParams } from '@/lib/statistics-period';

interface StatisticsPageProps {
  params: Promise<{ username: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: StatisticsPageProps): Promise<Metadata> {
  const profile = await loadProfile((await params).username);
  if (!profile) return {};
  const t = await getTranslations('statistics');
  return { title: t('pageTitle', { name: profile.displayName }) };
}

/**
 * The statistics tab of a profile for a chosen period (FR-STAT-001…004, FR-STAT-007, §6.1). Open
 * to guests for a public profile; a private one shows its statistics only to its owner (FR-PRIV-001).
 */
export default async function StatisticsPage({ params, searchParams }: StatisticsPageProps) {
  const { username } = await params;
  const [profile, viewer] = await Promise.all([loadProfile(username), loadViewer()]);
  if (!profile) notFound();
  const period = periodFromSearchParams(await searchParams);
  const own = isOwnProfile(viewer, profile);
  const statistics = await loadStatistics(profile.username, period, own);

  return (
    <StatisticsView
      path={`/users/${encodeURIComponent(profile.username)}/statistics`}
      period={period}
      statistics={statistics}
      own={own}
    />
  );
}
