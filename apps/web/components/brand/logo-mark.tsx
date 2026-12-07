import { cn } from '@/lib/utils';

/**
 * Flanr's mark until it has a real logo: an F with an exclamation mark on a rounded square of
 * Flanr's colour. The tab icon, app/icon.svg, is the same drawing with the colour written out
 * and larger letters, which a tab shows at a few pixels.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={cn('size-7', className)}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      {/* On the page the letters are at three quarters of their size in the tab icon, centred. */}
      <g
        className="fill-primary-foreground"
        transform="translate(16.25 16) scale(0.75) translate(-16.25 -16)"
      >
        <LogoGlyphs />
      </g>
    </svg>
  );
}

/** The F and the exclamation mark, drawn as shapes so that they need no font. */
function LogoGlyphs() {
  return (
    <>
      <rect x="7" y="7" width="4.25" height="18" rx="1" />
      <rect x="7" y="7" width="12.5" height="4" rx="1" />
      <rect x="7" y="14.25" width="10" height="3.75" rx="1" />
      <rect x="21.25" y="7" width="4" height="12" rx="1.25" />
      <circle cx="23.25" cy="22.75" r="2.25" />
    </>
  );
}
