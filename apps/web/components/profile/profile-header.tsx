import type { PublicProfile } from '@flanr/shared';
import { Lock, Map as MapIcon } from 'lucide-react';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Button } from '@/components/ui/button';
import { ProfileTabs } from './profile-tabs';

interface ProfileHeaderProps {
  profile: PublicProfile;
  /** Whether the viewer is the owner of the profile. */
  own: boolean;
}

/** The profile information (FR-PROF-002, FR-PROF-004) and the tabs of the profile. */
export async function ProfileHeader({ profile, own }: ProfileHeaderProps) {
  const t = await getTranslations('profile');
  const initial = profile.displayName.trim().charAt(0).toUpperCase() || '?';

  return (
    <header className="flex flex-col gap-5">
      <div className="flex items-start gap-4">
        {profile.avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- Clerk's pictures come from its own host.
          <img
            src={profile.avatarUrl}
            alt=""
            className="size-16 shrink-0 rounded-xl object-cover sm:size-20"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-muted text-2xl font-semibold text-muted-foreground sm:size-20"
          >
            {initial}
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="truncate text-2xl font-semibold tracking-tight">{profile.displayName}</h1>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>@{profile.username}</span>
            {own && (
              <span className="rounded-md bg-secondary px-1.5 py-px text-xs">{t('you')}</span>
            )}
            {profile.isPrivate && (
              <span className="inline-flex items-center gap-1 text-xs">
                <Lock aria-hidden className="size-3" />
                {t('private')}
              </span>
            )}
          </p>
          {profile.bio && <p className="mt-1 max-w-prose text-sm">{profile.bio}</p>}
        </div>
        <Button variant="outline" asChild className="shrink-0">
          <Link href="/map" aria-label={t('backToMap')}>
            <MapIcon aria-hidden />
            <span aria-hidden className="hidden sm:inline">
              {t('backToMap')}
            </span>
          </Link>
        </Button>
      </div>
      <ProfileTabs username={profile.username} />
    </header>
  );
}
