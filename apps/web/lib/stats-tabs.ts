/**
 * The parts of the statistics page (FR-STAT-007), each at a path of its own:
 * /users/{username}/stats, …/stats/cities and …/stats/countries.
 */
export const statsTabs = ['overview', 'cities', 'countries'] as const;

export type StatsTab = (typeof statsTabs)[number];

/** The tab of the path segments after /stats; null when they name no tab. */
export function tabOfSegments(segments: readonly string[] | undefined): StatsTab | null {
  if (!segments || segments.length === 0) return 'overview';
  const [segment] = segments;
  return segments.length === 1 && (segment === 'cities' || segment === 'countries')
    ? segment
    : null;
}

/** The tab that a pathname of the statistics page shows. */
export function tabOfPath(pathname: string): StatsTab {
  return tabOfSegments(pathname.split('/').slice(4)) ?? 'overview';
}

/** The pathname of a tab, from the pathname of any tab of the same user's statistics. */
export function tabPath(pathname: string, tab: StatsTab): string {
  // '', 'users', the username, 'stats': the username never decides where the tab starts.
  const base = pathname.split('/').slice(0, 4).join('/');
  return tab === 'overview' ? base : `${base}/${tab}`;
}

/** Adds a parameter to a query string that may be empty. */
export function withParam(search: string, name: string, value: string): string {
  const params = new URLSearchParams(search);
  params.set(name, value);
  return `?${params.toString()}`;
}
