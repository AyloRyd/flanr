import { useSyncExternalStore } from 'react';
import { localToday } from '@/lib/visit-date';

const unchanging = () => () => {};

/**
 * Today in the user's own time zone, where the calendar ends (OI-025). The server knows only
 * its own day, so the page renders with it first and switches after hydration if they differ.
 */
export function useToday(serverToday: string): string {
  return useSyncExternalStore(unchanging, localToday, () => serverToday);
}
