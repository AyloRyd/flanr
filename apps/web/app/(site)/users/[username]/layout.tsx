import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ProfileHeader } from '@/components/profile/profile-header';
import { loadProfile, loadViewer, isOwnProfile } from '@/lib/profile';

interface ProfileLayoutProps {
  children: ReactNode;
  params: Promise<{ username: string }>;
}

/** The profile of a user (FR-PROF-004, §6.1): the profile information above its tabs. */
export default async function ProfileLayout({ children, params }: ProfileLayoutProps) {
  const { username } = await params;
  const [profile, viewer] = await Promise.all([loadProfile(username), loadViewer()]);
  if (!profile) notFound();

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <ProfileHeader profile={profile} own={isOwnProfile(viewer, profile)} />
      {children}
    </div>
  );
}
