import type { StatsCity } from '@flanr/shared';
import Link from 'next/link';
import { flagEmoji } from '@/lib/flag';
import { cn } from '@/lib/utils';

/** A city of the statistics with its country's flag, leading to the city on the map. */
export function CityLink({ city, className }: { city: StatsCity; className?: string }) {
  return (
    <Link
      href={`/map/cities/${city.cityId}`}
      className={cn(
        'inline-flex min-w-0 items-baseline gap-1.5 rounded-sm underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        className,
      )}
    >
      <span aria-hidden className="shrink-0">
        {flagEmoji(city.countryCode)}
      </span>
      <span className="truncate">{city.name}</span>
    </Link>
  );
}
