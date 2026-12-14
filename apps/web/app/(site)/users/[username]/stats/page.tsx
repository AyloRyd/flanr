import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ProfileHeading } from '@/components/stats/profile-heading';
import { StatsView } from '@/components/stats/stats-view';
import { loadProfile, loadStats } from '@/lib/stats-page';
import { periodFromSearch } from '@/lib/stats-period';

export async function generateMetadata({
  params,
}: PageProps<'/users/[username]/stats'>): Promise<Metadata> {
  const profile = await loadProfile((await params).username);
  if (!profile) return {};
  const t = await getTranslations('stats');
  return { title: t('metaTitle', { name: profile.displayName }) };
}

/**
 * The statistics of a user (FR-STAT-001…004, FR-STAT-007, OI-025) over the period in the URL,
 * all time without one. Open to everyone for a public profile (FR-PROF-004); a private one
 * shows its statistics only to its owner (FR-PRIV-001).
 */
export default async function StatsPage({
  params,
  searchParams,
}: PageProps<'/users/[username]/stats'>) {
  const [{ username }, query] = await Promise.all([params, searchParams]);
  const profile = await loadProfile(username);
  if (!profile) notFound();
  const period = periodFromSearch(query);
  const [stats, t] = await Promise.all([
    loadStats(profile.username, period),
    getTranslations('stats'),
  ]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
      <ProfileHeading profile={profile} />
      {stats ? (
        <StatsView
          stats={stats}
          period={period}
          // The calendar ends on the user's own today, which only the browser knows (OI-025).
          serverToday={new Date().toISOString().slice(0, 10)}
        />
      ) : (
        <p className="text-muted-foreground">
          {t('privateProfile', { name: profile.displayName })}
        </p>
      )}
    </div>
  );
}
