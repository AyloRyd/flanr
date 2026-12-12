'use client';

import { CalendarRange } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFormatter, useTranslations } from 'next-intl';
import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  localToday,
  type StatisticsPeriod,
  periodHref,
  periodPresets,
  presetOf,
  presetPeriod,
} from '@/lib/statistics-period';
import { cn } from '@/lib/utils';

interface PeriodPickerProps {
  /** The address of the statistics without a period. */
  path: string;
  period: StatisticsPeriod;
}

const noSubscription = () => () => {};

/**
 * The choice of the period of the statistics (FR-STAT-007): ready periods as links, so that each
 * has its own address, and any range of days. The ready periods follow today in the browser's
 * time zone; on the server, before the page runs in the browser, they follow UTC.
 */
export function PeriodPicker({ path, period }: PeriodPickerProps) {
  const t = useTranslations('statistics.period');
  const today = useSyncExternalStore(noSubscription, localToday, () =>
    new Date().toISOString().slice(0, 10),
  );
  const current = presetOf(period, today);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <nav
        aria-label={t('label')}
        className="flex flex-wrap gap-0.5 rounded-lg bg-muted p-0.5 text-sm font-medium"
      >
        {periodPresets.map((preset) => (
          <Link
            key={preset}
            href={periodHref(path, presetPeriod(preset, today))}
            aria-current={current === preset ? 'page' : undefined}
            scroll={false}
            className={cn(
              'rounded-md px-3 py-1.5 transition-colors',
              current === preset
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {t(preset)}
          </Link>
        ))}
      </nav>
      <CustomPeriod path={path} period={period} active={current === null} today={today} />
    </div>
  );
}

function CustomPeriod({
  path,
  period,
  active,
  today,
}: PeriodPickerProps & { active: boolean; today: string }) {
  const t = useTranslations('statistics.period');
  const format = useFormatter();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(period.from ?? '');
  const [to, setTo] = useState(period.to ?? '');

  const day = (value: string) =>
    format.dateTime(new Date(`${value}T00:00:00Z`), { dateStyle: 'medium', timeZone: 'UTC' });
  const label = !active
    ? t('custom')
    : period.from && period.to
      ? t('range', { from: day(period.from), to: day(period.to) })
      : period.from
        ? t('since', { from: day(period.from) })
        : t('until', { to: day(period.to ?? today) });

  const apply = (event: FormEvent) => {
    event.preventDefault();
    setOpen(false);
    router.push(periodHref(path, { ...(from && { from }), ...(to && { to }) }), { scroll: false });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={active ? 'secondary' : 'ghost'}
          size="sm"
          aria-pressed={active}
          className={cn(!active && 'text-muted-foreground')}
        >
          <CalendarRange aria-hidden />
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72">
        <form onSubmit={apply} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="period-from">{t('from')}</Label>
              <Input
                id="period-from"
                type="date"
                value={from}
                max={to || today}
                onChange={(event) => setFrom(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="period-to">{t('to')}</Label>
              <Input
                id="period-to"
                type="date"
                value={to}
                min={from || undefined}
                max={today}
                onChange={(event) => setTo(event.target.value)}
              />
            </div>
          </div>
          <Button type="submit" size="sm" disabled={!from && !to}>
            {t('apply')}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
