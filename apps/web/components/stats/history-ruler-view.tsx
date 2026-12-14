'use client';

import { useFormatter, useTranslations } from 'next-intl';
import {
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { barHeight, monthInPeriod, type HistoryRuler, type RulerYear } from '@/lib/history-ruler';
import {
  isWholeYears,
  monthsPeriod,
  yearPeriod,
  type Month,
  type Period,
} from '@/lib/stats-period';
import { cn } from '@/lib/utils';
import { useStatsNavigation } from './stats-navigation';
import { useMonthLabel, usePeriodLabel, utcDay } from './use-period-label';
import { useScrolledToEnd } from './use-scrolled-to-end';

interface HistoryRulerViewProps {
  ruler: HistoryRuler;
  /** Visits without a date: they lie somewhere before the registration, so only all time has them. */
  undated: number;
  /** The buttons beside the ruler's readout: all time and the choice of months. */
  controls: ReactNode;
}

/** A drag across the ruler, from the month where it started to the one under the pointer. */
interface Drag {
  anchor: Month;
  current: Month;
}

/**
 * Every dated visit of the user as a bar per month, to choose the period from (FR-STAT-007): a
 * month or a year with a click, any run of months by dragging across them with a mouse or a pen,
 * or with Shift and a click to stretch the period to a month. On a touch screen the ruler
 * scrolls, so a tap chooses a month and dragging is left to the scrolling.
 */
export function HistoryRulerView({ ruler, undated, controls }: HistoryRulerViewProps) {
  const t = useTranslations('stats.period');
  const periodLabel = usePeriodLabel();
  const monthLabel = useMonthLabel();
  const { period, go } = useStatsNavigation();
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hovered, setHovered] = useState<Month | null>(null);
  const [focused, setFocused] = useState<Month | null>(null);
  const lastPointer = useRef<string | null>(null);
  const scroller = useScrolledToEnd<HTMLDivElement>();

  const shown: Period = drag ? monthsPeriod(drag.anchor, drag.current) : period;
  const visits = new Map(ruler.months.map((entry) => [entry.month, entry.visits]));
  // The readout names the months being dragged across, or the one under the pointer or in focus.
  const pointed = hovered ?? focused;
  const readout = drag
    ? periodLabel(shown)
    : pointed
      ? t('monthVisits', { month: monthLabel(pointed), count: visits.get(pointed) ?? 0 })
      : t('hint');

  const choose = (month: Month, stretch: boolean) => {
    if (stretch && period) {
      const from = period.from.slice(0, 7);
      const to = period.to.slice(0, 7);
      go(monthsPeriod(month < from ? month : from, month > to ? month : to));
    } else {
      go(monthsPeriod(month, month));
    }
  };

  /** The month under the pointer, also when it has left the bars above or below them. */
  const monthAt = (event: PointerEvent<HTMLElement>): Month | null => {
    const bars = event.currentTarget.getBoundingClientRect();
    const visible = scroller.current?.getBoundingClientRect() ?? bars;
    const left = Math.max(bars.left, visible.left) + 1;
    const right = Math.min(bars.right, visible.right) - 1;
    const x = Math.min(Math.max(event.clientX, left), right);
    const element = document.elementFromPoint(x, bars.top + bars.height / 2);
    return element?.closest<HTMLElement>('[data-month]')?.dataset.month ?? null;
  };

  const pointerHandlers = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      lastPointer.current = event.pointerType;
      if (event.pointerType === 'touch' || event.button !== 0) return;
      const month = monthAt(event);
      if (!month) return;
      // No text selection while dragging.
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      setDrag({ anchor: month, current: month });
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (event.pointerType === 'touch') return;
      const month = monthAt(event);
      if (!drag) setHovered(month);
      else if (month && month !== drag.current) setDrag({ ...drag, current: month });
    },
    onPointerUp: (event: PointerEvent<HTMLElement>) => {
      if (!drag) return;
      setDrag(null);
      if (drag.anchor === drag.current) choose(drag.anchor, event.shiftKey);
      else go(monthsPeriod(drag.anchor, drag.current));
    },
    onPointerCancel: () => setDrag(null),
    onPointerLeave: () => setHovered(null),
  };

  const clickMonth = (month: Month) => (event: MouseEvent<HTMLButtonElement>) => {
    // A mouse or a pen has chosen on pointerup; a finger and the keyboard choose here.
    if (event.detail !== 0 && lastPointer.current !== 'touch') return;
    choose(month, event.shiftKey);
  };

  // The ruler is one stop for the Tab key; the arrow keys move along its months.
  const periodEnd = period?.to.slice(0, 7);
  const tabbable =
    focused ?? (periodEnd && visits.has(periodEnd) ? periodEnd : ruler.months.at(-1)?.month);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="min-h-5 text-sm text-muted-foreground tabular-nums">{readout}</p>
        <div className="flex flex-wrap gap-2">{controls}</div>
      </div>
      <div ref={scroller} className="overflow-x-auto overscroll-x-contain pb-1">
        <div className="flex w-max min-w-full gap-2">
          {undated > 0 && <UndatedBlock count={undated} included={shown === null} />}
          <div
            className="grid flex-1 [--month:0.875rem] sm:[--month:0px]"
            style={{
              gridTemplateColumns: `repeat(${ruler.months.length}, minmax(var(--month), 1fr))`,
            }}
          >
            <div
              role="group"
              aria-label={t('ruler')}
              onKeyDown={moveAlong}
              className="col-span-full grid h-20 touch-pan-x grid-cols-subgrid border-b border-foreground/20 select-none"
              {...pointerHandlers}
            >
              {ruler.months.map(({ month, visits: count }) => (
                <MonthBar
                  key={month}
                  month={month}
                  height={barHeight(count, ruler.peak)}
                  state={monthInPeriod(month, shown)}
                  allTime={shown === null}
                  label={t('monthVisits', { month: monthLabel(month), count })}
                  tabbable={month === tabbable}
                  onClick={clickMonth(month)}
                  onFocus={() => setFocused(month)}
                  onBlur={() => setFocused(null)}
                />
              ))}
            </div>
            {ruler.monthLabels !== 'none' && (
              <MonthLabels
                months={ruler.months.map(({ month }) => month)}
                every={ruler.monthLabels === 'every'}
              />
            )}
            <div className="col-span-full grid grid-cols-subgrid">
              {ruler.years.map((year) => (
                <YearButton
                  key={year.year}
                  year={year}
                  chosen={
                    !!period &&
                    isWholeYears(period) &&
                    period.from === `${year.year}-01-01` &&
                    period.to === `${year.year}-12-31`
                  }
                  onClick={() => go(yearPeriod(year.year))}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Moves the focus to the month before or after with the arrow keys, or to the first or last. */
function moveAlong(event: KeyboardEvent<HTMLElement>) {
  const buttons = [
    ...event.currentTarget.querySelectorAll<HTMLButtonElement>('button[data-month]'),
  ];
  const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
  const target =
    event.key === 'ArrowLeft'
      ? index - 1
      : event.key === 'ArrowRight'
        ? index + 1
        : event.key === 'Home'
          ? 0
          : event.key === 'End'
            ? buttons.length - 1
            : null;
  if (index < 0 || target === null) return;
  event.preventDefault();
  buttons[Math.min(Math.max(target, 0), buttons.length - 1)]?.focus();
}

interface MonthBarProps {
  month: Month;
  /** The share of the ruler's height the bar fills. */
  height: number;
  state: ReturnType<typeof monthInPeriod>;
  allTime: boolean;
  label: string;
  tabbable: boolean;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  onFocus: () => void;
  onBlur: () => void;
}

function MonthBar({
  month,
  height,
  state,
  allTime,
  label,
  tabbable,
  onClick,
  onFocus,
  onBlur,
}: MonthBarProps) {
  return (
    <button
      type="button"
      data-month={month}
      aria-label={label}
      aria-pressed={!allTime && state !== 'none'}
      tabIndex={tabbable ? 0 : -1}
      onClick={onClick}
      onFocus={onFocus}
      onBlur={onBlur}
      className="flex h-full items-end px-px outline-none hover:bg-foreground/5 focus-visible:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-[1.5px]"
    >
      <span
        className={cn(
          'w-full rounded-t-[3px] motion-safe:transition-colors',
          state === 'whole' && 'bg-visits-2',
          state === 'part' && 'bg-visits-2/45',
          state === 'none' && 'bg-foreground/20',
        )}
        style={{ height: `${height * 100}%` }}
      />
    </button>
  );
}

/** The months' initials under the bars, or only those of the quarters where there is less room. */
function MonthLabels({ months, every }: { months: Month[]; every: boolean }) {
  const format = useFormatter();
  return (
    <div
      aria-hidden
      className="col-span-full grid grid-cols-subgrid pt-1 text-[0.625rem] leading-none text-muted-foreground"
    >
      {months.map((month) => {
        const number = Number(month.slice(5));
        const shown = every || number % 3 === 1;
        return (
          <span key={month} className={cn('whitespace-nowrap', every ? 'text-center' : 'pl-0.5')}>
            {shown &&
              format.dateTime(utcDay(`${month}-01`), {
                month: every ? 'narrow' : 'short',
                timeZone: 'UTC',
              })}
          </span>
        );
      })}
    </div>
  );
}

interface YearButtonProps {
  year: RulerYear;
  chosen: boolean;
  onClick: () => void;
}

/** A year under its months, which chooses the whole year; with the visits that have only it. */
function YearButton({ year, chosen, onClick }: YearButtonProps) {
  const t = useTranslations('stats.period');
  const yearOnly = year.yearOnly > 0 ? t('yearOnly', { count: year.yearOnly }) : null;
  return (
    <button
      type="button"
      aria-pressed={chosen}
      title={yearOnly ?? undefined}
      onClick={onClick}
      style={{ gridColumn: `${year.start + 1} / span ${year.span}` }}
      className={cn(
        'mt-1.5 flex min-w-0 items-baseline gap-1 overflow-hidden rounded-r-md border-l border-foreground/20 py-0.5 pr-1 pl-1.5 text-left text-sm whitespace-nowrap hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        chosen ? 'font-semibold text-foreground' : 'text-muted-foreground',
      )}
    >
      {/* A year with only a month or two on the ruler has no room for its name. */}
      <span className={cn(year.span < 3 && 'sr-only')}>{year.year}</span>
      {yearOnly && year.span >= 3 && (
        <span aria-hidden className="text-xs text-muted-foreground">
          +{year.yearOnly}
        </span>
      )}
      {yearOnly && <span className="sr-only">{yearOnly}</span>}
    </button>
  );
}

/** The undated visits beside the ruler, hatched: they belong to no month, only to all time. */
function UndatedBlock({ count, included }: { count: number; included: boolean }) {
  const t = useTranslations('stats.period');
  return (
    <div className="flex w-14 shrink-0 flex-col" title={t('undated', { count })}>
      <div
        className={cn(
          'hatched h-20 rounded-t-[3px] border-b border-foreground/20',
          included ? 'text-visits-2' : 'text-foreground/30',
        )}
      />
      <span aria-hidden className="pt-1 text-[0.625rem] leading-none text-muted-foreground">
        {t('undatedShort')}
      </span>
      <span aria-hidden className="mt-1.5 py-0.5 text-sm text-muted-foreground tabular-nums">
        {count}
      </span>
      <span className="sr-only">{t('undated', { count })}</span>
    </div>
  );
}
