import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { serverApi } from '@/lib/api';
import { periodFromSearch, periodSearch } from '@/lib/stats-period';

/**
 * The signed-in user's own statistics, which the left panel links to without knowing the
 * username. A guest is sent to the landing page, where the sign-in form is (§6.1).
 */
export default async function OwnStatsPage({ searchParams }: PageProps<'/me/stats'>) {
  const { userId } = await auth();
  if (!userId) redirect('/');
  const { data } = await serverApi().GET('/v1/me');
  if (!data) redirect('/');
  const period = periodFromSearch(await searchParams);
  redirect(`/users/${encodeURIComponent(data.username)}/stats${periodSearch(period)}`);
}
