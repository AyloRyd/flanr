'use client';

import { Bookmark, Heart, type LucideIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useOptimistic, useState, useTransition } from 'react';
import type { UnvisitedList } from '@/app/(site)/cities/[cityId]/actions';
import { StrikeLine } from '@/components/city/strike-line';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { useOptionalWorkspace } from '@/components/workspace/workspace-context';
import { Button } from '@/components/ui/button';
import { setListed } from '@/lib/fresh-actions';
import { cn } from '@/lib/utils';

interface DefaultListButtonProps {
  /** The Planned list or the Wishlist. */
  list: UnvisitedList;
  cityId: number;
  /** False for a guest, who is asked to sign in instead (FR-AUTH-002). */
  signedIn: boolean;
  /** Whether the city is in this list now. */
  listed: boolean;
  /** Only the icon, with the label as its name and tooltip, as in the city panel. */
  iconOnly?: boolean;
  /**
   * Shown but inactive, for a visited city, which is in the Visited list and can be in neither
   * the Planned list nor the Wishlist (BR-004). Its tooltip says why.
   */
  unavailable?: boolean;
  /** For the button itself, such as its corners when it is part of a group. */
  buttonClassName?: string;
}

/** What tells the two lists apart on the button: its texts and icons. */
const looks = {
  planned: {
    add: 'plan',
    listedLabel: 'planned',
    remove: 'unplan',
    failed: 'planFailed',
    visited: 'planVisited',
    unavailable: 'planUnavailable',
    icon: Bookmark,
  },
  wishlist: {
    add: 'wish',
    listedLabel: 'wished',
    remove: 'unwish',
    failed: 'wishFailed',
    visited: 'wishVisited',
    unavailable: 'wishUnavailable',
    icon: Heart,
  },
} as const satisfies Record<UnvisitedList, Record<string, string | LucideIcon>>;

/**
 * Saves the city to the Planned list or the Wishlist, or removes it (FR-LIST-002, FR-LIST-011).
 * A city in the other of the two moves here in the same action (BR-004). The button shows the new
 * state at once and goes back if the API refuses.
 */
export function DefaultListButton({
  list,
  cityId,
  signedIn,
  listed,
  iconOnly = false,
  unavailable = false,
  buttonClassName,
}: DefaultListButtonProps) {
  const t = useTranslations('city');
  const look = looks[list];
  const [shownListed, setShownListed] = useOptimistic(listed);
  const [pending, startTransition] = useTransition();
  const [promptOpen, setPromptOpen] = useState(false);
  const [problem, setProblem] = useState<'visited' | 'failed' | null>(null);
  const workspace = useOptionalWorkspace();

  function toggle() {
    if (!signedIn) {
      setPromptOpen(true);
      return;
    }
    const next = !shownListed;
    setProblem(null);
    // A city just added shows on the map at once, also when its list was hidden there.
    if (next) workspace?.showOnMap(list);
    startTransition(async () => {
      setShownListed(next);
      const result = await setListed(list, cityId, next);
      if (!result.ok) setProblem(result.problem);
    });
  }

  const Icon = look.icon;
  const label = shownListed ? t(look.listedLabel) : t(look.add);

  return (
    // An inactive button shows no tooltip of its own, so the wrapper says why it is inactive.
    <div
      className="flex flex-col items-start gap-2"
      title={unavailable ? t(look.unavailable) : undefined}
    >
      <Button
        variant="secondary"
        size={iconOnly ? 'icon-lg' : 'lg'}
        // No border at all: even a transparent one shows the page around the fill as a frame.
        className={cn('relative rounded-xl border-0 bg-clip-border', buttonClassName)}
        onClick={toggle}
        disabled={pending || unavailable}
        aria-pressed={shownListed}
        aria-label={iconOnly ? label : undefined}
        title={
          unavailable ? undefined : shownListed ? t(look.remove) : iconOnly ? label : undefined
        }
      >
        {/* The icon is filled while the city is in the list, and an outline while it is not. */}
        <Icon aria-hidden className={cn(shownListed && 'fill-current')} />
        {!iconOnly && label}
        {unavailable && <StrikeLine />}
      </Button>
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem === 'visited' ? t(look.visited) : t(look.failed)}
        </p>
      )}
      <SignInPrompt
        title={t('signInPrompt.planTitle')}
        open={promptOpen}
        onOpenChange={setPromptOpen}
      />
    </div>
  );
}
