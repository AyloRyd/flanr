'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

/** The attributes that tie a field to the problem message of the form. */
interface FieldProps {
  'aria-invalid': true | undefined;
  'aria-describedby': string;
}

/** A choice of one option among a few, drawn as buttons side by side but read as radio buttons. */
export function PrecisionTabs<T extends string>({
  label,
  options,
  value,
  onChange,
  optionLabel,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  optionLabel: (option: T) => string;
}) {
  return (
    <RadioGroupPrimitive.Root
      aria-label={label}
      value={value}
      onValueChange={(next) => onChange(next as T)}
      className="grid auto-cols-fr grid-flow-col rounded-lg bg-muted p-1 text-sm font-medium"
    >
      {options.map((option) => (
        <RadioGroupPrimitive.Item
          key={option}
          value={option}
          className="rounded-md px-2 py-1.5 whitespace-nowrap text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:bg-background data-[state=checked]:text-foreground data-[state=checked]:shadow-sm"
        >
          {optionLabel(option)}
        </RadioGroupPrimitive.Item>
      ))}
    </RadioGroupPrimitive.Root>
  );
}

/** A year typed in, or stepped one year back or forward, never past the current year. */
export function YearStepper({
  value,
  onChange,
  maxYear,
  fieldProps,
}: {
  value: string;
  onChange: (value: string) => void;
  maxYear: number;
  fieldProps: FieldProps;
}) {
  const t = useTranslations('city.visitForm');
  const id = useId();
  const year = Number(value);
  const known = value.trim() !== '' && Number.isInteger(year);
  const step = (by: number) => onChange(String((known ? year : maxYear) + by));

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium">
        {t('year')}
      </label>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label={t('previousYear')}
          onClick={() => step(-1)}
        >
          <ChevronLeft aria-hidden />
        </Button>
        <Input
          id={id}
          type="number"
          inputMode="numeric"
          max={maxYear}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-9 flex-1 text-center text-base font-medium tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          {...fieldProps}
        />
        <Button
          type="button"
          variant="outline"
          size="icon-lg"
          aria-label={t('nextYear')}
          disabled={known && year >= maxYear}
          onClick={() => step(1)}
        >
          <ChevronRight aria-hidden />
        </Button>
      </div>
    </div>
  );
}

/** The twelve months as a grid of buttons; months after `lastMonth` cannot be chosen. */
export function MonthGrid({
  value,
  onChange,
  lastMonth,
  fieldProps,
}: {
  value: string;
  onChange: (value: string) => void;
  /** The last month that is not in the future, 1–12; 12 for a past year. */
  lastMonth: number;
  fieldProps: FieldProps;
}) {
  const t = useTranslations('city.visitForm');
  const format = useFormatter();
  const id = useId();
  const monthName = (month: number, style: 'short' | 'long') =>
    format.dateTime(new Date(Date.UTC(2000, month - 1, 1)), { month: style, timeZone: 'UTC' });

  return (
    <div className="flex flex-col gap-2">
      <p id={id} className="text-sm font-medium">
        {t('month')}
      </p>
      <RadioGroupPrimitive.Root
        aria-labelledby={id}
        value={value}
        onValueChange={onChange}
        className="grid grid-cols-4 gap-1.5"
        {...fieldProps}
      >
        {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => (
          <RadioGroupPrimitive.Item
            key={month}
            value={String(month)}
            aria-label={monthName(month, 'long')}
            disabled={month > lastMonth}
            className={cn(
              'h-9 rounded-md border border-input text-sm outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-40 dark:bg-input/30',
              'data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground',
            )}
          >
            {monthName(month, 'short')}
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>
    </div>
  );
}
