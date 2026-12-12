import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { loadViewer } from '@/lib/profile';

/** The signed-in user's own profile; a guest signs in first (FR-AUTH-002). */
export default async function OwnProfilePage() {
  const viewer = await loadViewer();
  if (!viewer) return (await auth()).redirectToSignIn();
  redirect(`/users/${encodeURIComponent(viewer.username)}/statistics`);
}
