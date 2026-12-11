import { redirect } from 'next/navigation';

/** The statistics are the only tab of the profile so far (§6.1). */
export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  redirect(`/users/${encodeURIComponent(username)}/statistics`);
}
