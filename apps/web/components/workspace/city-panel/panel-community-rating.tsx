'use client';

import type { CommunityRating } from '@flanr/shared';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { RatingValue } from '@/components/city/rating-value';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

/**
 * The community rating in the row of the actions, with the number of ratings. A click
 * opens the averages of the criteria (FR-CITY-003, FR-RATE-005), folded away as §6.1 asks.
 */
export function PanelCommunityRating({
  rating,
  className,
}: {
  rating: CommunityRating;
  className?: string;
}) {
  const t = useTranslations('city');

  if (rating.average === null) {
    return (
      <div
        className={cn(
          'flex h-10 min-w-0 items-center gap-1.5 rounded-xl border border-dashed py-1 pr-2.5 pl-1',
          className,
        )}
      >
        <span className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg text-lg font-bold text-muted-foreground">
          –
        </span>
        <span className="flex min-w-0 flex-col text-left leading-tight">
          <span className="truncate text-xs text-muted-foreground">{t('communityRating')}</span>
          <span className="truncate text-xs">{t('noRatingsShort')}</span>
        </span>
      </div>
    );
  }

  return (
    <Popover>
      <PopoverTrigger
        className={cn(
          'group flex h-10 min-w-0 items-center gap-1.5 rounded-xl border py-1 pr-1 pl-1 transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
          className,
        )}
        aria-label={t('communityRatingOpen', { count: rating.count })}
      >
        <RatingValue value={rating.average} className="h-8 min-w-8 py-0 text-base" />
        <span className="flex min-w-0 flex-col text-left leading-tight">
          <span className="truncate text-xs text-muted-foreground">{t('communityRating')}</span>
          <span className="truncate text-xs font-medium">
            {t('ratingCount', { count: rating.count })}
          </span>
        </span>
        <ChevronDown
          aria-hidden
          className="ml-auto size-3.5 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180"
        />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-4">
        <h2 className="text-sm font-semibold">{t('communityRating')}</h2>
        <p className="text-xs text-muted-foreground">{t('criteria')}</p>
        <dl className="mt-2 divide-y">
          {rating.criteria.map((criterion) => (
            <div key={criterion.key} className="flex items-center justify-between gap-4 py-2">
              <dt className="text-sm">{criterion.name}</dt>
              <dd className="flex items-center gap-2 text-xs text-muted-foreground">
                {criterion.average === null ? (
                  t('notRated')
                ) : (
                  <>
                    {t('ratingCount', { count: criterion.count })}
                    <RatingValue value={criterion.average} className="min-w-10 text-sm" />
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </PopoverContent>
    </Popover>
  );
}
