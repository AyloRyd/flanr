'use client';

import { CalendarPlus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { VisitForm } from '@/components/city/visit-form';
import { Button } from '@/components/ui/button';
import { useSignIn } from '@/components/use-sign-in';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface LogVisitButtonProps {
  cityId: number;
  cityName: string;
  /** The day the signed-in user registered, as YYYY-MM-DD; null for a guest (FR-AUTH-002). */
  registeredOn: string | null;
  /** The user lived in the city: having lived there stands above any visit (BR-016). */
  lived?: boolean;
  /** For the button itself, such as its corners when it is part of a group. */
  buttonClassName?: string;
  /** For the block of the button and its status, such as its width in a row. */
  className?: string;
}

/**
 * Opens the visit form (FR-VIS-001), or sends a guest to sign in first (FR-AUTH-002). It is
 * inactive for a city the user lived in (BR-016).
 */
export function LogVisitButton({
  cityId,
  cityName,
  registeredOn,
  lived = false,
  buttonClassName,
  className,
}: LogVisitButtonProps) {
  const t = useTranslations('city');
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const signIn = useSignIn();

  function openForm() {
    if (registeredOn === null) {
      signIn();
      return;
    }
    setSaved(false);
    setOpen(true);
  }

  return (
    <div className={cn('flex flex-col items-start gap-2', className)}>
      <Button
        size="lg"
        className={cn('rounded-xl', buttonClassName)}
        onClick={openForm}
        disabled={lived}
      >
        <CalendarPlus aria-hidden />
        {t('logVisit')}
      </Button>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {saved && t('visitSaved')}
      </p>

      {registeredOn !== null && (
        <Dialog open={open} onOpenChange={setOpen}>
          {/* Wider than other dialogs, so that its four kinds of date fit in one row. */}
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t('visitForm.title', { city: cityName })}</DialogTitle>
              <DialogDescription>{t('visitForm.description')}</DialogDescription>
            </DialogHeader>
            <VisitForm
              cityId={cityId}
              registeredOn={registeredOn}
              onSaved={() => {
                setOpen(false);
                setSaved(true);
              }}
              onCancel={() => setOpen(false)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
