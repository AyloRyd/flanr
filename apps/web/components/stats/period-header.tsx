'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { stepPeriod, type Month } from '@/lib/stats-period';
import { useStatsNavigation } from './stats-navigation';
import { usePeriodLabel } from './use-period-label';

interface PeriodHeaderProps {
  /** The first month of the history, before which there is nothing to step to. */
  firstMonth: Month;
  today: string;
}

/**
 * The name of the period, as large as the page has it, and the steps to the period of the same
 * length before and after it: the month before a month, the three years before three years.
 */
export function PeriodHeader({ firstMonth, today }: PeriodHeaderProps) {
  const t = useTranslations('stats.period');
  const label = usePeriodLabel();
  const { period, go } = useStatsNavigation();
  const previous = period && stepPeriod(period, -1);
  const next = period && stepPeriod(period, 1);

  return (
    <div className="flex items-start gap-4">
      <h2
        id="stats-period"
        aria-live="polite"
        className="min-w-0 flex-1 text-5xl leading-[0.95] font-extrabold tracking-tight text-balance sm:text-7xl"
      >
        {label(period)}
      </h2>
      <div className="flex shrink-0 gap-1.5 pt-1 sm:pt-3">
        <StepButton
          name={previous ? t('previousTo', { period: label(previous) }) : t('previous')}
          disabled={!previous || previous.to < `${firstMonth}-01`}
          onClick={() => previous && go(previous)}
        >
          <ChevronLeft />
        </StepButton>
        <StepButton
          name={next ? t('nextTo', { period: label(next) }) : t('next')}
          disabled={!next || next.from > today}
          onClick={() => next && go(next)}
        >
          <ChevronRight />
        </StepButton>
      </div>
    </div>
  );
}

interface StepButtonProps {
  /** What the step does, with the period it leads to. */
  name: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}

function StepButton({ name, disabled, onClick, children }: StepButtonProps) {
  return (
    <Button
      variant="outline"
      size="icon-lg"
      aria-label={name}
      title={name}
      disabled={disabled}
      onClick={onClick}
      className="size-10 [&_svg:not([class*='size-'])]:size-5"
    >
      {children}
    </Button>
  );
}
