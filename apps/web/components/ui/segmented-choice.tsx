'use client';

import type { LucideIcon } from 'lucide-react';
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';

interface SegmentedChoiceProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  optionLabel: (option: T) => string;
  /** An icon before an option's name, if any. */
  optionIcon?: (option: T) => LucideIcon;
}

/** A choice of one option among a few, drawn as buttons side by side but read as radio buttons. */
export function SegmentedChoice<T extends string>({
  label,
  options,
  value,
  onChange,
  optionLabel,
  optionIcon,
}: SegmentedChoiceProps<T>) {
  return (
    <RadioGroupPrimitive.Root
      aria-label={label}
      value={value}
      onValueChange={(next) => onChange(next as T)}
      className="grid auto-cols-fr grid-flow-col rounded-lg bg-muted p-1 text-sm font-medium"
    >
      {options.map((option) => {
        const Icon = optionIcon?.(option);
        return (
          <RadioGroupPrimitive.Item
            key={option}
            value={option}
            className="inline-flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:bg-background data-[state=checked]:text-foreground data-[state=checked]:shadow-sm"
          >
            {Icon && <Icon aria-hidden className="size-4" />}
            {optionLabel(option)}
          </RadioGroupPrimitive.Item>
        );
      })}
    </RadioGroupPrimitive.Root>
  );
}
