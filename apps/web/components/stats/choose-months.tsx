'use client';

import { CalendarRange } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { NativeSelect } from '@/components/ui/native-select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { addMonths, monthsPeriod, type Month } from '@/lib/stats-period';
import { useStatsNavigation } from './stats-navigation';
import { utcDay } from './use-period-label';

interface ChooseMonthsProps {
  /** The first year the user can choose: that of their first dated visit. */
  firstYear: number;
  today: string;
}

const monthNumbers = Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0'));

/**
 * Any run of whole months, from one month to many years, chosen with the browser's own selects:
 * the way to a period for the keyboard, and for periods too long to drag across on the ruler.
 */
export function ChooseMonths({ firstYear, today }: ChooseMonthsProps) {
  const t = useTranslations('stats.period');
  const { period, go } = useStatsNavigation();
  const [open, setOpen] = useState(false);
  const thisMonth = today.slice(0, 7);
  // It opens on the period shown; for all time, on the last twelve months.
  const initialFrom = period?.from.slice(0, 7) ?? addMonths(thisMonth, -11);
  const initialTo = period?.to.slice(0, 7) ?? thisMonth;
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  // A period from a shared link may start before the history.
  const earliestYear = Math.min(firstYear, Number(initialFrom.slice(0, 4)));
  const lastYear = Number(today.slice(0, 4));
  const years = Array.from({ length: lastYear - earliestYear + 1 }, (_, index) => lastYear - index);

  const openChange = (next: boolean) => {
    if (next) {
      setFrom(initialFrom);
      setTo(initialTo);
    }
    setOpen(next);
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setOpen(false);
    go(monthsPeriod(from, to));
  };

  return (
    <Popover open={open} onOpenChange={openChange}>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <CalendarRange aria-hidden />
          {t('choose')}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-76 p-4">
        <form onSubmit={submit} className="flex flex-col gap-3">
          <MonthField label={t('from')} value={from} years={years} onChange={setFrom} />
          <MonthField label={t('to')} value={to} years={years} onChange={setTo} />
          <Button type="submit" className="mt-1">
            {t('show')}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

interface MonthFieldProps {
  label: string;
  value: Month;
  years: number[];
  onChange: (month: Month) => void;
}

function MonthField({ label, value, years, onChange }: MonthFieldProps) {
  const t = useTranslations('stats.period');
  const format = useFormatter();
  const labelId = useId();
  const [year = '', month = '01'] = value.split('-');

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className="grid grid-cols-[2.75rem_1fr_5.5rem] items-center gap-2"
    >
      <span id={labelId} className="text-sm text-muted-foreground">
        {label}
      </span>
      <NativeSelect
        aria-label={t('month')}
        value={month}
        onChange={(event) => onChange(`${year}-${event.target.value}`)}
      >
        {monthNumbers.map((number) => (
          <option key={number} value={number}>
            {format.dateTime(utcDay(`2000-${number}-01`), { month: 'long', timeZone: 'UTC' })}
          </option>
        ))}
      </NativeSelect>
      <NativeSelect
        aria-label={t('year')}
        value={year}
        onChange={(event) => onChange(`${event.target.value}-${month}`)}
      >
        {years.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </NativeSelect>
    </div>
  );
}
