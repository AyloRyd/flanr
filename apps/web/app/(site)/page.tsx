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
    <div className="group flex justify-center px-4 py-12 sm:py-16">
      {/* The server renders a placeholder in the form's place, so that the page does not look
          empty while Clerk's script loads, which takes a few seconds on a slow network. It goes
          as soon as Clerk's form is on the page. */}
      <SignInPlaceholder />
      {/* Hash routing keeps every step of signing in or up on this one page. */}
      <SignIn routing="hash" withSignUp />
    </div>
  );
}

/** The outline of Clerk's form, its fields still empty and pulsing. */
function SignInPlaceholder() {
  return (
    <div
      aria-hidden
      className="flex w-full max-w-[25rem] animate-pulse group-has-[.cl-rootBox]:hidden flex-col gap-6 rounded-xl border bg-card p-8 shadow-sm"
    >
      <div className="mx-auto h-6 w-40 rounded-md bg-muted" />
      <div className="h-10 rounded-md bg-muted" />
      <div className="mx-auto h-3 w-8 rounded-sm bg-muted" />
      <div className="flex flex-col gap-2">
        <div className="h-4 w-48 rounded-sm bg-muted" />
        <div className="h-10 rounded-md bg-muted" />
      </div>
      <div className="h-10 rounded-md bg-primary/40" />
    </div>
  );
}
