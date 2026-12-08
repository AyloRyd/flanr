'use client';

import type { CommunityRating } from '@flanr/shared';
import { ChevronDown } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { RatingValue } from '@/components/city/rating-value';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

/**
 * The community rating beside the city's name, large, with the number of ratings. A click
 * opens the averages of the criteria (FR-CITY-003, FR-RATE-005), folded away as §6.1 asks.
 */
export function PanelCommunityRating({ rating }: { rating: CommunityRating }) {
  const t = useTranslations('city');

  if (rating.average === null) {
    return (
      <div className="flex shrink-0 flex-col items-center gap-1 text-center">
        <span className="inline-flex min-w-12 items-center justify-center rounded-lg border border-dashed px-2 py-1 text-2xl font-bold text-muted-foreground">
          –
        </span>
        <span className="max-w-20 text-xs leading-tight text-muted-foreground">
          {t('noRatingsShort')}
        </span>
      </div>
    );
  }

  return (
    <Popover>
      <PopoverTrigger
        className="group flex shrink-0 flex-col items-center gap-1 rounded-xl p-1 text-center hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        aria-label={t('communityRatingOpen', { count: rating.count })}
      >
        <RatingValue value={rating.average} className="text-2xl" />
        <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
          {t('ratingCount', { count: rating.count })}
          <ChevronDown
            aria-hidden
            className="size-3.5 transition-transform group-data-[state=open]:rotate-180"
          />
        </span>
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
