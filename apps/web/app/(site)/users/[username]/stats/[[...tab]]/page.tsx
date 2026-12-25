import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { StatsView } from '@/components/stats/stats-view';
import { loadProfile, loadStats } from '@/lib/stats-page';
import { periodFromSearch } from '@/lib/stats-period';
import { tabOfSegments } from '@/lib/stats-tabs';

export async function generateMetadata({
  params,
}: PageProps<'/users/[username]/stats/[[...tab]]'>): Promise<Metadata> {
  const profile = await loadProfile((await params).username);
  if (!profile) return {};
  const t = await getTranslations('stats');
  return { title: t('metaTitle', { name: profile.displayName }) };
}

/**
 * The statistics of a user (FR-STAT-001…004, FR-STAT-007, OI-025) over the period in the URL,
 * all time without one: the overview at /stats, the tables of cities and countries at
 * /stats/cities and /stats/countries. The page switches between them in the browser. Open to
 * everyone for a public profile (FR-PROF-004); a private one shows its statistics only to its
 * owner (FR-PRIV-001).
 */
export default async function StatsPage({
  params,
  searchParams,
}: PageProps<'/users/[username]/stats/[[...tab]]'>) {
  const [{ username, tab }, query] = await Promise.all([params, searchParams]);
  if (tabOfSegments(tab) === null) notFound();
  const profile = await loadProfile(username);
  if (!profile) notFound();
  const period = periodFromSearch(query);
  const [stats, t] = await Promise.all([
    loadStats(profile.username, period),
    getTranslations('stats'),
  ]);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="sr-only">{t('heading', { name: profile.displayName })}</h1>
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
