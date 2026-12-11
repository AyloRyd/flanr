'use client';

import {
  checkVisitDate,
  parseVisitDate,
  visitDateFromFields,
  type Visit,
  type VisitDatePrecision,
} from '@flanr/shared';
import { CircleHelp } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useId, useState, useTransition, type FormEvent } from 'react';
import type { VisitProblem } from '@/app/(site)/cities/[cityId]/actions';
import { logVisit, updateVisit } from '@/lib/fresh-actions';
import { MonthGrid, YearStepper } from '@/components/city/visit-date-fields';
import { SegmentedChoice } from '@/components/ui/segmented-choice';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatVisitDateForDisplay, localToday } from '@/lib/visit-date';

/** The date precisions of BR-003, and "no date" for a visit before the registration (BR-002). */
type Precision = VisitDatePrecision | 'none';

const precisions: Precision[] = ['day', 'month', 'year', 'none'];

/**
 * The fields of the form, filled from a dated visit that is edited, or empty but for the current
 * year, which is where the year picker starts.
 */
function initialFields(visit: Visit | undefined, currentYear: string) {
  const empty = { precision: 'day' as Precision, day: '', month: '', year: currentYear };
  if (!visit?.date) return empty;
  const date = visit.date;
  switch (visit.datePrecision) {
    case 'day':
      return { ...empty, day: date };
    case 'month':
      return {
        ...empty,
        precision: 'month' as const,
        month: String(Number(date.slice(5))),
        year: date.slice(0, 4),
      };
    default:
      return { ...empty, precision: 'year' as const, year: date };
  }
}

/** A problem the form finds itself, or one of the date rules the API checks too. */
type FormProblem = VisitProblem | 'incomplete';

interface VisitFormProps {
  cityId: number;
  /** The day the user registered, as YYYY-MM-DD. Visits after it need a date (BR-002). */
  registeredOn: string;
  /** A dated visit to change (FR-VIS-006); without it, the form logs a new visit. */
  visit?: Visit;
  onSaved: () => void;
  onCancel: () => void;
}

/**
 * Logs a visit with a date of day, month or year precision, or without a date if the user
 * confirms that it was before their registration (FR-VIS-001…003), or changes the date of a
 * visit (FR-VIS-006). The hint explains the recommended visit model (FR-VIS-008).
 */
export function VisitForm({ cityId, registeredOn, visit, onSaved, onCancel }: VisitFormProps) {
  const t = useTranslations('city.visitForm');
  const format = useFormatter();
  const id = useId();
  const today = localToday();
  const currentYear = Number(today.slice(0, 4));
  const currentMonth = Number(today.slice(5, 7));
  const [initial] = useState(() => initialFields(visit, String(currentYear)));
  const [precision, setPrecision] = useState<Precision>(initial.precision);
  const [day, setDay] = useState(initial.day);
  const [month, setMonth] = useState(initial.month);
  const [year, setYear] = useState(initial.year);
  const [beforeRegistration, setBeforeRegistration] = useState(false);
  const [problem, setProblem] = useState<FormProblem | null>(null);
  const [pending, startTransition] = useTransition();

  // A visit after the registration cannot lose its date (FR-VIS-004), so "no date" is not offered.
  const offered = visit && !visit.beforeRegistration ? precisions.slice(0, 3) : precisions;
  const registrationDate = formatVisitDateForDisplay(format, registeredOn);

  /** The visit as the API takes it, or the problem that keeps it from being saved. */
  function readVisit():
    { visit: { date: string | null; beforeRegistration: boolean } } | { problem: FormProblem } {
    const date = precision === 'none' ? null : visitDateFromFields(precision, { day, month, year });
    if (precision !== 'none' && date === null) return { problem: 'incomplete' };

    const dateProblem = checkVisitDate(
      { date: date ? parseVisitDate(date) : null, beforeRegistration },
      { today, registeredOn, previousDate: visit?.date ? parseVisitDate(visit.date) : null },
    );
    if (dateProblem) return { problem: dateProblem };
    return { visit: { date, beforeRegistration: date === null } };
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const read = readVisit();
    if ('problem' in read) {
      setProblem(read.problem);
      return;
    }
    setProblem(null);
    startTransition(async () => {
      const result = visit
        ? await updateVisit(cityId, visit.id, read.visit)
        : await logVisit(cityId, read.visit);
      if (result.ok) onSaved();
      else setProblem(result.problem);
    });
  }

  const problemId = `${id}-problem`;
  const invalid = problem !== null && problem !== 'failed';
  const fieldProps = { 'aria-invalid': invalid || undefined, 'aria-describedby': problemId };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <SegmentedChoice
        label={t('precision')}
        options={offered}
        value={precision}
        onChange={(value) => {
          setPrecision(value);
          setProblem(null);
        }}
        optionLabel={(value) => t(`precisionOption.${value}`)}
      />

      {precision === 'day' && (
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-day`}>{t('date')}</Label>
          <Input
            id={`${id}-day`}
            type="date"
            max={today}
            value={day}
            onChange={(event) => setDay(event.target.value)}
            className="h-9"
            {...fieldProps}
          />
        </div>
      )}

      {(precision === 'month' || precision === 'year') && (
        <div className="flex flex-col gap-4">
          <YearStepper
            value={year}
            onChange={setYear}
            maxYear={currentYear}
            fieldProps={fieldProps}
          />
          {precision === 'month' && (
            <MonthGrid
              value={month}
              onChange={setMonth}
              lastMonth={Number(year) === currentYear ? currentMonth : 12}
              fieldProps={fieldProps}
            />
          )}
        </div>
      )}

      {precision === 'none' && (
        <div className="flex flex-col gap-2 rounded-lg border bg-muted/50 p-3">
          <Label className="flex items-start gap-2.5 leading-snug">
            <Checkbox
              checked={beforeRegistration}
              onCheckedChange={(checked) => setBeforeRegistration(checked === true)}
              className="mt-0.5"
              {...fieldProps}
            />
            {t('beforeRegistration', { date: registrationDate })}
          </Label>
          <p className="pl-6.5 text-sm text-muted-foreground">{t('undatedNote')}</p>
        </div>
      )}

      <p id={problemId} role="alert" className="text-sm text-destructive empty:hidden">
        {problem && t(`problem.${problem}`)}
      </p>

      <details className="group text-sm">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
          <CircleHelp aria-hidden className="size-4" />
          {t('helpTitle')}
        </summary>
        <p className="mt-2 leading-relaxed text-muted-foreground">{t('helpText')}</p>
      </details>

      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" size="lg" onClick={onCancel}>
          {t('cancel')}
        </Button>
        <Button type="submit" size="lg" disabled={pending}>
          {t('save')}
        </Button>
      </div>
    </form>
  );
}
