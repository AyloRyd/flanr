import { SignIn } from '@clerk/nextjs';
import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';

/**
 * The landing page: under the site header, only Clerk's form, which signs in or up
 * (FR-AUTH-002…005). A signed-in user goes to the map straight away.
 */
export default async function LandingPage() {
  const { userId } = await auth();
  if (userId) redirect('/map');

  return (
    <div className="flex justify-center px-4 py-12 sm:py-16">
      {/* Hash routing keeps every step of signing in or up on this one page. */}
      <SignIn routing="hash" withSignUp />
    </div>
  );
}
