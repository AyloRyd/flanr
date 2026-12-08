import { useId, type ReactNode } from 'react';

/** A part of the city panel under a small heading, without a frame of its own. */
export function PanelSection({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();

  return (
    <section aria-labelledby={id} className="flex flex-col gap-3 border-t pt-5">
      <h2 id={id} className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}
