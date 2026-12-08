'use client';

import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useOptimistic, useState, useTransition } from 'react';
import { setPlanned } from '@/lib/fresh-actions';
import { StrikeLine } from '@/components/city/strike-line';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PlanButtonProps {
  cityId: number;
  /** False for a guest, who is asked to sign in instead (FR-AUTH-002). */
  signedIn: boolean;
  planned: boolean;
  /** Only the icon, with the label as its name and tooltip, as in the city panel. */
  iconOnly?: boolean;
  /**
   * Shown but inactive, for a visited city, which is in the Visited list and cannot be planned
   * (BR-004). Its tooltip says why.
   */
  unavailable?: boolean;
  /** For the button itself, such as its corners when it is part of a group. */
  buttonClassName?: string;
}

/**
 * Saves the city to the Planned list or removes it (FR-LIST-002). Not shown for a visited city,
 * which is in the Visited list (BR-004). The button shows the new state at once and goes back if
 * the API refuses.
 */
export function PlanButton({
  cityId,
  signedIn,
  planned,
  iconOnly = false,
  unavailable = false,
  buttonClassName,
}: PlanButtonProps) {
  const t = useTranslations('city');
  const [shownPlanned, setShownPlanned] = useOptimistic(planned);
  const [pending, startTransition] = useTransition();
  const [promptOpen, setPromptOpen] = useState(false);
  const [problem, setProblem] = useState<'visited' | 'failed' | null>(null);

  function toggle() {
    if (!signedIn) {
      setPromptOpen(true);
      return;
    }
    const next = !shownPlanned;
    setProblem(null);
    startTransition(async () => {
      setShownPlanned(next);
      const result = await setPlanned(cityId, next);
      if (!result.ok) setProblem(result.problem);
    });
  }

  return (
    // An inactive button shows no tooltip of its own, so the wrapper says why it is inactive.
    <div
      className="flex flex-col items-start gap-2"
      title={unavailable ? t('planUnavailable') : undefined}
    >
      <Button
        variant={shownPlanned ? 'secondary' : 'outline'}
        size={iconOnly ? 'icon-lg' : 'lg'}
        className={cn('relative rounded-xl', buttonClassName)}
        onClick={toggle}
        disabled={pending || unavailable}
        aria-pressed={shownPlanned}
        aria-label={iconOnly ? (shownPlanned ? t('planned') : t('plan')) : undefined}
        title={
          unavailable ? undefined : shownPlanned ? t('unplan') : iconOnly ? t('plan') : undefined
        }
      >
        {shownPlanned ? <BookmarkCheck aria-hidden /> : <Bookmark aria-hidden />}
        {!iconOnly && (shownPlanned ? t('planned') : t('plan'))}
        {unavailable && <StrikeLine />}
      </Button>
      {problem && (
        <p role="alert" className="text-sm text-destructive">
          {problem === 'visited' ? t('planVisited') : t('planFailed')}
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
