'use client';

import type { CitySummary, List } from '@flanr/shared';
import { ChevronRight, Lock, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { ListDetailsForm } from '@/components/lists/list-details-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useLargeNav } from '@/components/workspace/sidebar/nav-item';
import { createList, loadListCities, loadMyLists } from '@/lib/list-actions';
import { cn } from '@/lib/utils';

/** What a request of the panel has brought so far. */
type Loaded<T> = { state: 'loading' } | { state: 'failed' } | { state: 'ready'; value: T };

/** Loads when the key is new: the first time, and again for other data. */
function useLoaded<T>(load: () => Promise<T>, key: string): Loaded<T> {
  const [loaded, setLoaded] = useState<{ key: string; result: Loaded<T> }>({
    key: '',
    result: { state: 'loading' },
  });
  useEffect(() => {
    let current = true;
    load().then(
      (value) => current && setLoaded({ key, result: { state: 'ready', value } }),
      () => current && setLoaded({ key, result: { state: 'failed' } }),
    );
    return () => {
      current = false;
    };
    // `load` changes with every render; the key says when the data is another.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return loaded.key === key ? loaded.result : { state: 'loading' };
}

interface CustomListsProps {
  onOpen: (list: List) => void;
  /** Grows when a list is made, so that the lists load again. */
  version: number;
}

/** The user's custom lists with their numbers of cities. */
export function CustomLists({ onOpen, version }: CustomListsProps) {
  const t = useTranslations('workspace.nav');
  const large = useLargeNav();
  const lists = useLoaded(loadMyLists, String(version));

  return (
    <div className="flex flex-col gap-2">
      {lists.state === 'loading' && <Placeholder rows={3} />}
      {lists.state === 'failed' && <Note>{t('loadFailed')}</Note>}
      {lists.state === 'ready' && lists.value.length === 0 && <Note>{t('noLists')}</Note>}
      {lists.state === 'ready' && lists.value.length > 0 && (
        <ul aria-label={t('lists')} className="flex flex-col gap-0.5">
          {lists.value.map((list) => (
            <li key={list.id}>
              <button
                type="button"
                onClick={() => onOpen(list)}
                className={cn(
                  'group flex w-full items-center gap-3 rounded-lg text-left hover:bg-muted',
                  large ? 'px-3 py-3' : 'px-2.5 py-2',
                )}
              >
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      'flex items-center gap-1.5 font-medium',
                      large ? 'text-base' : 'text-sm',
                    )}
                  >
                    <span className="truncate">{list.title}</span>
                    {list.visibility === 'private' && (
                      <Lock aria-label={t('private')} className="size-3 shrink-0" />
                    )}
                  </span>
                  <span className={cn('text-muted-foreground', large ? 'text-sm' : 'text-xs')}>
                    {t('cityCount', { count: list.entryCount })}
                  </span>
                </span>
                <ChevronRight
                  aria-hidden
                  className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The cities of one custom list in their order; a city opens on the map. */
export function CustomListCities({
  list,
  onSelect,
}: {
  list: List;
  onSelect: (city: CitySummary) => void;
}) {
  const t = useTranslations('workspace.nav');
  const large = useLargeNav();
  const cities = useLoaded(() => loadListCities(list.id), String(list.id));

  if (cities.state === 'loading') return <Placeholder rows={Math.min(list.entryCount, 6) || 1} />;
  if (cities.state === 'failed') return <Note>{t('loadFailed')}</Note>;
  if (cities.value.length === 0) return <Note>{t('emptyList')}</Note>;
  return (
    <ol aria-label={list.title} className="flex flex-col gap-0.5">
      {cities.value.map((city, index) => (
        <li key={city.id}>
          <button
            type="button"
            onClick={() => onSelect(city)}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg text-left hover:bg-muted',
              large ? 'px-3 py-2.5' : 'px-2.5 py-1.5',
            )}
          >
            <span className="w-5 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className={cn('block truncate', large ? 'text-base' : 'text-sm')}>
                {city.name}
              </span>
              <span
                className={cn(
                  'block truncate text-muted-foreground',
                  large ? 'text-sm' : 'text-xs',
                )}
              >
                {[city.region, city.country.name].filter(Boolean).join(', ')}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

/** A small button that makes a new list in a dialog. */
export function NewListButton({ onCreated }: { onCreated: () => void }) {
  const t = useTranslations('lists');
  const large = useLargeNav();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className={cn('shrink-0', large ? 'h-9 px-3 text-sm' : 'h-7 px-2')}
      >
        <Plus aria-hidden />
        {t('new')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('newTitle')}</DialogTitle>
            <DialogDescription>{t('newDescription')}</DialogDescription>
          </DialogHeader>
          <ListDetailsForm
            initial={{ title: '', description: null, visibility: 'public' }}
            submitLabel={t('create')}
            onSubmit={async (details) => {
              const result = await createList(details);
              if (!result.ok) return false;
              setOpen(false);
              onCreated();
              return true;
            }}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

function Note({ children }: { children: string }) {
  return <p className="px-2.5 py-2 text-sm text-muted-foreground">{children}</p>;
}

/** Grey rows while the panel loads. */
function Placeholder({ rows }: { rows: number }) {
  return (
    <div aria-hidden className="flex flex-col gap-2 px-2.5 py-1">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex flex-col gap-1.5 py-1">
          <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
          <div className="h-2.5 w-1/3 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
