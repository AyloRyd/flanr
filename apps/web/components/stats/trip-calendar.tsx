'use client';

import { lastDayOfMonth, type StatsCity, type StatsPeriod, type UserStats } from '@flanr/shared';
import { useFormatter, useTranslations } from 'next-intl';
import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { calendarLayout, type CalendarYear } from '@/lib/stats-calendar';
import type { Month } from '@/lib/stats-period';
import { cn } from '@/lib/utils';
import { weekGrid, type GridDay } from '@/lib/week-grid';
import { CityLink } from './city-link';
import { useMonthLabel, utcDay } from './use-period-label';
import { useScrolledToEnd } from './use-scrolled-to-end';

/** How many years the calendar shows before a button for the earlier ones. */
const shownYears = 3;

/** The colours of a day by its visits, with a text colour that reads on each. */
const levelClass = {
  1: 'bg-visits-1 text-black dark:text-white',
  2: 'bg-visits-2 text-white',
  3: 'bg-visits-3 text-white dark:text-black',
  4: 'bg-visits-4 text-white dark:text-black',
} as const;

/** What the days of the calendar need to know beside their own visits. */
interface CalendarContext {
  calendarFrom: string;
  today: string;
  selected: string | null;
  /** The day that the Tab key reaches; the arrow keys move from it to the other days. */
  tabbable: string | null;
  onSelect: (date: string) => void;
  onFocus: (date: string) => void;
}

interface TripCalendarProps {
  stats: UserStats;
  today: string;
}

/**
 * The dated visits of the period day by day (FR-STAT-003): a short period as the grids of its
 * months, a longer one as a row of weeks per year. Days before the calendar starts are hatched,
 * since visits without a day may lie on them. Pointing at a day shows its date and the number
 * of its cities; a chosen day lists them.
 */
export function TripCalendar({ stats, today }: TripCalendarProps) {
  const t = useTranslations('stats.calendar');
  const format = useFormatter();
  const [selected, setSelected] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const [allYears, setAllYears] = useState(false);
  const tip = useRef<DayTipHandle>(null);
  const visits = useMemo(
    () => new Map(stats.days.map((day) => [day.date, day.cityIds])),
    [stats.days],
  );
  const cities = useMemo(
    () => new Map(stats.cities.map((city) => [city.cityId, city])),
    [stats.cities],
  );
  const { calendarFrom } = stats;
  const longDate = (date: string) =>
    format.dateTime(utcDay(date), { dateStyle: 'long', timeZone: 'UTC' });

  if (!calendarFrom) {
    return <CalendarSection note={t('none')} />;
  }
  const { from, to } = stats.period;
  const period = from && to ? { from, to } : null;
  const layout = calendarLayout(period, calendarFrom, today);
  if (!layout) {
    return <CalendarSection note={t('outside', { date: longDate(calendarFrom) })} />;
  }

  const placedDays = stats.days.filter((day) => day.date >= calendarFrom);
  const placed = placedDays.reduce((sum, day) => sum + day.cityIds.length, 0);
  const notPlaced = stats.totals.visits - placed;
  const context: CalendarContext = {
    calendarFrom,
    today,
    selected,
    tabbable: focused ?? selected ?? placedDays.at(-1)?.date ?? null,
    onSelect: (date) => setSelected((current) => (current === date ? null : date)),
    onFocus: setFocused,
  };
  const years = layout.kind === 'years' ? layout.years : [];
  const shown = allYears ? years : years.slice(0, shownYears);
  // The first day the calendar shows: whether it starts later, so the days before are hatched.
  const firstShown = layout.kind === 'years' ? years.at(-1)?.from : from;
  const startsInside = firstShown !== undefined && firstShown !== null && firstShown < calendarFrom;
  const note =
    notPlaced > 0
      ? t('notPlaced', { count: notPlaced, date: longDate(calendarFrom) })
      : startsInside
        ? t('startsOn', { date: longDate(calendarFrom) })
        : null;
  const describeDay = (date: string) => {
    const day = format.dateTime(utcDay(date), { dateStyle: 'full', timeZone: 'UTC' });
    return date < calendarFrom
      ? t('dayBefore', { date: day })
      : t('day', { date: day, count: new Set(visits.get(date)).size });
  };

  return (
    <CalendarSection legend={<Legend hatched={startsInside} />}>
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_15rem]">
        {/* The note ends the calendar's own column, so the chosen day's cities never move it. */}
        <div
          onKeyDown={(event) => {
            if (event.key === 'Escape') tip.current?.hide();
            moveAlongDays(event);
          }}
          onPointerOver={(event) => {
            // A tap chooses the day, which lists its cities anyway.
            if (event.pointerType !== 'touch') pointAtDay(event.target, tip.current);
          }}
          onPointerLeave={() => tip.current?.hide()}
          onFocus={(event) => {
            if (event.target.matches(':focus-visible')) pointAtDay(event.target, tip.current);
          }}
          onBlur={() => tip.current?.hide()}
          className="flex min-w-0 flex-col gap-6"
        >
          {layout.kind === 'months' ? (
            <div
              className={cn(
                'grid gap-8',
                layout.months.length === 1 && 'max-w-sm',
                layout.months.length > 1 && 'sm:grid-cols-2',
                layout.months.length > 2 && 'xl:grid-cols-3',
              )}
            >
              {layout.months.map((month) => (
                <MonthGrid
                  key={month}
                  month={month}
                  period={period}
                  visits={visits}
                  context={context}
                />
              ))}
            </div>
          ) : (
            <>
              {shown.map((year) => (
                <YearStrip key={year.year} year={year} visits={visits} context={context} />
              ))}
              {shown.length < years.length && (
                <Button variant="outline" className="self-start" onClick={() => setAllYears(true)}>
                  {t('earlierYears', { count: years.length - shown.length })}
                </Button>
              )}
            </>
          )}
          {note && <CalendarNote text={note} />}
        </div>
        <DayDetails
          date={selected}
          cityIds={(selected && visits.get(selected)) || []}
          cities={cities}
        />
      </div>
      <DayTip ref={tip} describe={describeDay} />
    </CalendarSection>
  );
}

interface CalendarSectionProps {
  legend?: ReactNode;
  /** Shown in place of the calendar, when the period has none. */
  note?: string;
  children?: ReactNode;
}

function CalendarSection({ legend, note, children }: CalendarSectionProps) {
  const t = useTranslations('stats.calendar');
  return (
    <section aria-labelledby="stats-calendar" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="stats-calendar" className="text-xl font-semibold tracking-tight">
          {t('title')}
        </h2>
        {legend}
      </div>
      {children}
      {note && <CalendarNote text={note} />}
    </section>
  );
}

function CalendarNote({ text }: { text: string }) {
  return <p className="max-w-3xl text-sm text-muted-foreground">{text}</p>;
}

/** Moves the focus to the day with visits before or after, in the order of the dates. */
function moveAlongDays(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
  const edge = { Home: 'first', End: 'last' }[event.key];
  if (step === undefined && edge === undefined) return;
  const days = [
    ...event.currentTarget.querySelectorAll<HTMLButtonElement>('button[data-day]'),
  ].sort((a, b) => (a.dataset.day ?? '').localeCompare(b.dataset.day ?? ''));
  const index = days.indexOf(document.activeElement as HTMLButtonElement);
  if (index < 0) return;
  event.preventDefault();
  const target = edge === 'first' ? 0 : edge === 'last' ? days.length - 1 : index + (step ?? 0);
  days[Math.min(Math.max(target, 0), days.length - 1)]?.focus();
}

/** Shows the note of the day under the pointer or the focus, and hides it away from the days. */
function pointAtDay(target: EventTarget, tip: DayTipHandle | null) {
  if (!tip || !(target instanceof Element)) return;
  const cell = target.closest<HTMLElement>('[data-day]');
  if (cell?.dataset.day) tip.show(cell.dataset.day, cell.getBoundingClientRect());
  // In the gaps between the days the note stays, so that it does not flicker.
  else if (!target.closest('[data-days]')) tip.hide();
}

interface DayTipHandle {
  show: (date: string, anchor: DOMRect) => void;
  hide: () => void;
}

interface DayTipProps {
  ref: Ref<DayTipHandle>;
  describe: (date: string) => string;
}

/**
 * The note over the day that the pointer or the keyboard is on: its date and the number of its
 * cities, without their names. Its state is its own, so that pointing at the days does not draw
 * the whole calendar again. It hides when anything scrolls, since that moves the day.
 */
function DayTip({ ref, describe }: DayTipProps) {
  const [shown, setShown] = useState<{ date: string; anchor: DOMRect } | null>(null);
  useImperativeHandle(
    ref,
    () => ({
      show: (date, anchor) =>
        setShown((current) => (current?.date === date ? current : { date, anchor })),
      hide: () => setShown(null),
    }),
    [],
  );
  useEffect(() => {
    if (!shown) return;
    const hide = () => setShown(null);
    window.addEventListener('scroll', hide, { capture: true, passive: true });
    return () => window.removeEventListener('scroll', hide, { capture: true });
  }, [shown]);

  return shown
    ? createPortal(<TipBox text={describe(shown.date)} anchor={shown.anchor} />, document.body)
    : null;
}

/** How far the note keeps from the edges of the window. */
const tipMargin = 8;

/** The note itself, in the look of the other notes of Flanr (InfoTip), above the day. */
function TipBox({ text, anchor }: { text: string; anchor: DOMRect }) {
  const box = useRef<HTMLDivElement>(null);
  // Centred over the day, but inside the window; its width is known only once it is drawn.
  useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    const left = anchor.left + anchor.width / 2 - node.offsetWidth / 2;
    const mostLeft = window.innerWidth - tipMargin - node.offsetWidth;
    node.style.left = `${Math.max(tipMargin, Math.min(left, mostLeft))}px`;
  }, [anchor, text]);

  return (
    <div
      ref={box}
      role="tooltip"
      style={{ top: anchor.top - 6 }}
      className="pointer-events-none fixed z-50 -translate-y-full rounded-lg border bg-popover px-2.5 py-1.5 text-xs whitespace-nowrap text-popover-foreground shadow-md"
    >
      {text}
    </div>
  );
}

interface YearStripProps {
  year: CalendarYear;
  visits: ReadonlyMap<string, number[]>;
  context: CalendarContext;
}

/**
 * A year as weeks from Monday to Sunday. Every year has its whole shape, so that the months of
 * the years line up; the days outside the period are left faint.
 */
function YearStrip({ year, visits, context }: YearStripProps) {
  const t = useTranslations('stats.calendar');
  const format = useFormatter();
  const grid = useMemo(
    () => weekGrid(`${year.year}-01-01`, `${year.year}-12-31`, visits, context.calendarFrom),
    [year.year, visits, context.calendarFrom],
  );
  let visitCount = 0;
  let dayCount = 0;
  for (const week of grid.weeks) {
    for (const day of week) {
      if (day && day.cityIds.length > 0) {
        visitCount += day.cityIds.length;
        dayCount += 1;
      }
    }
  }
  const columns = { gridTemplateColumns: `repeat(${grid.weeks.length}, minmax(0, 1fr))` };
  const scroller = useScrolledToEnd<HTMLDivElement>();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-lg font-semibold tabular-nums">{year.year}</h3>
        <span className="text-sm text-muted-foreground">
          {t('yearSummary', { visits: visitCount, days: dayCount })}
        </span>
      </div>
      <div ref={scroller} className="overflow-x-auto pb-1">
        <div className="flex min-w-[40rem] flex-col gap-1">
          <div aria-hidden className="grid text-xs text-muted-foreground" style={columns}>
            {grid.monthStarts.map(({ month, week }) => (
              <span
                key={month}
                className="col-span-4 row-start-1"
                style={{ gridColumnStart: week + 1 }}
              >
                {format.dateTime(utcDay(`${month}-01`), { month: 'short', timeZone: 'UTC' })}
              </span>
            ))}
          </div>
          <div data-days className="grid grid-flow-col grid-rows-7 gap-[3px]" style={columns}>
            {grid.weeks.flatMap((week, weekIndex) =>
              week.map((day, weekday) =>
                day ? (
                  <DayCell
                    key={day.date}
                    day={day}
                    inPeriod={day.date >= year.from && day.date <= year.to}
                    context={context}
                  />
                ) : (
                  <span key={`${weekIndex}-${weekday}`} />
                ),
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface MonthGridProps {
  month: Month;
  period: StatsPeriod | null;
  visits: ReadonlyMap<string, number[]>;
  context: CalendarContext;
}

/** A month as a wall calendar, for a short period, with the number of each day. */
function MonthGrid({ month, period, visits, context }: MonthGridProps) {
  const format = useFormatter();
  const monthLabel = useMonthLabel();
  const grid = weekGrid(`${month}-01`, lastDayOfMonth(`${month}-01`), visits, context.calendarFrom);
  // 1 January 2024 was a Monday.
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    format.dateTime(utcDay(`2024-01-0${index + 1}`), { weekday: 'narrow', timeZone: 'UTC' }),
  );

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-lg font-semibold">{monthLabel(month)}</h3>
      <div data-days className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
        {weekdays.map((name, index) => (
          <span key={index} aria-hidden className="pb-1 text-muted-foreground">
            {name}
          </span>
        ))}
        {grid.weeks
          .flat()
          .map((day, index) =>
            day ? (
              <DayCell
                key={day.date}
                day={day}
                inPeriod={!period || (day.date >= period.from && day.date <= period.to)}
                context={context}
                numbered
              />
            ) : (
              <span key={index} />
            ),
          )}
      </div>
    </div>
  );
}

interface DayCellProps {
  day: GridDay;
  inPeriod: boolean;
  context: CalendarContext;
  /** Shows the number of the day, as a month's grid does. */
  numbered?: boolean;
}

function DayCell({ day, inPeriod, context, numbered = false }: DayCellProps) {
  const t = useTranslations('stats.calendar');
  const format = useFormatter();
  const number = numbered ? Number(day.date.slice(8)) : null;
  const shape = cn(
    'flex aspect-square items-center justify-center rounded-[3px]',
    numbered && 'rounded-md',
  );

  if (!inPeriod || day.date > context.today) {
    return (
      <span aria-hidden className={cn(shape, 'bg-foreground/[0.035] text-muted-foreground/50')}>
        {number}
      </span>
    );
  }
  // The other days carry their date too, for the note that the pointer shows over each.
  if (!day.covered) {
    return (
      <span aria-hidden data-day={day.date} className={cn(shape, 'hatched text-foreground/20')}>
        {number !== null && <span className="text-muted-foreground">{number}</span>}
      </span>
    );
  }
  if (day.level === 0) {
    return (
      <span
        aria-hidden
        data-day={day.date}
        className={cn(shape, 'bg-foreground/10 text-muted-foreground')}
      >
        {number}
      </span>
    );
  }
  const selected = context.selected === day.date;
  const date = format.dateTime(utcDay(day.date), { dateStyle: 'full', timeZone: 'UTC' });
  return (
    <button
      type="button"
      data-day={day.date}
      aria-label={t('day', { date, count: new Set(day.cityIds).size })}
      aria-pressed={selected}
      tabIndex={context.tabbable === day.date ? 0 : -1}
      onClick={() => context.onSelect(day.date)}
      onFocus={() => context.onFocus(day.date)}
      className={cn(
        shape,
        levelClass[day.level],
        'font-medium outline-none hover:ring-2 hover:ring-foreground/40 focus-visible:ring-2 focus-visible:ring-ring',
        selected && 'ring-2 ring-foreground ring-offset-2 ring-offset-background',
      )}
    >
      {number}
    </button>
  );
}

/** What the colours and the hatching of the calendar mean. */
function Legend({ hatched }: { hatched: boolean }) {
  const t = useTranslations('stats.calendar');
  const swatch = 'size-3 rounded-[3px]';
  return (
    <div
      aria-hidden
      className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground"
    >
      {hatched && (
        <span className="flex items-center gap-1.5">
          <span className={cn(swatch, 'hatched text-foreground/30')} />
          {t('hatched')}
        </span>
      )}
      <span className="flex items-center gap-1">
        {t('fewer')}
        <span className={cn(swatch, 'ml-0.5 bg-foreground/10')} />
        {([1, 2, 3, 4] as const).map((level) => (
          <span key={level} className={cn(swatch, levelClass[level])} />
        ))}
        <span className="ml-0.5">{t('more')}</span>
      </span>
    </div>
  );
}

interface DayDetailsProps {
  date: string | null;
  cityIds: number[];
  cities: ReadonlyMap<number, StatsCity>;
}

/** The cities of the chosen day, each once with the number of its visits. */
function DayDetails({ date, cityIds, cities }: DayDetailsProps) {
  const t = useTranslations('stats.calendar');
  const format = useFormatter();
  const counts = new Map<number, number>();
  for (const cityId of cityIds) counts.set(cityId, (counts.get(cityId) ?? 0) + 1);

  return (
    <div aria-live="polite" className="flex flex-col gap-3 lg:border-l lg:pl-8">
      {date && cityIds.length > 0 ? (
        <>
          <div>
            <h3 className="font-semibold">
              {format.dateTime(utcDay(date), {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                timeZone: 'UTC',
              })}
            </h3>
            <p className="text-sm text-muted-foreground">
              {t('visits', { count: cityIds.length })}
            </p>
          </div>
          <ul className="flex flex-col gap-1.5">
            {[...counts].map(([cityId, count]) => {
              const city = cities.get(cityId);
              return (
                city && (
                  <li key={cityId} className="flex items-baseline justify-between gap-3">
                    <CityLink city={city} />
                    {count > 1 && (
                      <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                        ×{count}
                      </span>
                    )}
                  </li>
                )
              );
            })}
          </ul>
        </>
      ) : (
        <p className="text-sm text-muted-foreground">{t('chooseDay')}</p>
      )}
    </div>
  );
}
