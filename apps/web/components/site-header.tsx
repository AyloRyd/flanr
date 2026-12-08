import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { AccountMenu } from '@/components/account-menu';
import { ThemeToggle } from '@/components/theme-toggle';

/** The bar at the top of every page. Navigation links join it as their pages are built. */
export function SiteHeader() {
  const t = useTranslations('app');

  return (
    // Its background runs under the status bar of the Android app (apps/android).
    <header className="sticky top-0 z-40 border-b bg-background/90 pt-(--inset-top) backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="text-xl font-bold tracking-tight text-primary">
          {t('name')}
        </Link>
        <nav className="flex items-center gap-2">
          <ThemeToggle />
          <AccountMenu />
        </nav>
      </div>
    </header>
  );
}
