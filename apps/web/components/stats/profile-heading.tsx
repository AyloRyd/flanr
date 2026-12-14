import type { PublicProfile } from '@flanr/shared';
import { useTranslations } from 'next-intl';

/**
 * Whose statistics these are, and the parts of them: the overview, and the statistics by
 * country and by region, which are coming (FR-STAT-002, OI-031).
 */
export function ProfileHeading({ profile }: { profile: PublicProfile }) {
  const t = useTranslations('stats');
  return (
    <header className="flex flex-col gap-6">
      <h1 className="sr-only">{t('heading', { name: profile.displayName })}</h1>
      <div className="flex items-center gap-3">
        <Avatar profile={profile} />
        <div className="min-w-0">
          <p className="truncate font-semibold">{profile.displayName}</p>
          <p className="truncate text-sm text-muted-foreground">@{profile.username}</p>
        </div>
      </div>
      <nav aria-label={t('sections')} className="flex gap-6 border-b text-sm">
        <span
          aria-current="page"
          className="-mb-px border-b-2 border-foreground pb-2.5 font-semibold"
        >
          {t('overview')}
        </span>
        <ComingSection label={t('countries')} />
        <ComingSection label={t('regions')} />
      </nav>
    </header>
  );
}

function ComingSection({ label }: { label: string }) {
  const t = useTranslations('stats');
  return (
    <span aria-disabled className="flex shrink-0 items-center gap-1.5 pb-2.5 text-muted-foreground">
      {label}
      <span className="rounded-md border border-dashed px-1.5 text-[0.6875rem] leading-4 font-medium">
        {t('soon')}
      </span>
    </span>
  );
}

/** The picture of the account, or the first letter of the name where there is none. */
function Avatar({ profile }: { profile: PublicProfile }) {
  if (profile.avatarUrl) {
    return (
      // A Clerk avatar, which Next.js does not need to resize.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={profile.avatarUrl} alt="" className="size-11 shrink-0 rounded-full" />
    );
  }
  return (
    <span
      aria-hidden
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-lg font-semibold text-muted-foreground"
    >
      {profile.displayName.slice(0, 1).toUpperCase()}
    </span>
  );
}
