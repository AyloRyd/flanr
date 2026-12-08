'use client';

import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SegmentedProps<T extends string> {
  /** The accessible name of the group. */
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  /** The visible name of an option. */
  optionLabel: (option: T) => string;
  /** An icon before the name of an option. */
  optionIcon?: ((option: T) => LucideIcon) | undefined;
  /** Shown but inactive, with no option to choose. */
  disabled?: boolean | undefined;
  className?: string | undefined;
}

/** A choice of one among a few options, as buttons side by side. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  optionLabel,
  optionIcon,
  disabled = false,
  className,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      aria-disabled={disabled || undefined}
      className={cn(
        'grid grid-flow-col rounded-lg bg-muted p-0.5 text-xs font-medium',
        disabled && 'opacity-50',
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          disabled={disabled}
          onClick={() => onChange(option)}
          className={cn(
            'inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5',
            value === option
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground enabled:hover:text-foreground',
          )}
        >
          {optionIcon && <Icon icon={optionIcon(option)} />}
          {optionLabel(option)}
        </button>
      ))}
    </div>
  );
}

function Icon({ icon: Glyph }: { icon: LucideIcon }) {
  return <Glyph aria-hidden className="size-3.5 shrink-0" />;
}
