/**
 * A diagonal line across an inactive icon button, so that it reads as unavailable at a glance
 * and not only by its fainter colour. Its button needs to be positioned (relative).
 */
export function StrikeLine() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <span className="h-0.5 w-6 -rotate-45 rounded-full bg-current" />
    </span>
  );
}
