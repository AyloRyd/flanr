'use client';

import { maxListDescriptionLength, maxListTitleLength, type Visibility } from '@flanr/shared';
import { Globe, Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useState, useTransition, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SegmentedChoice } from '@/components/ui/segmented-choice';

const visibilities = ['public', 'private'] as const satisfies readonly Visibility[];
const visibilityIcons = { public: Globe, private: Lock };

export interface ListDetails {
  title: string;
  description: string | null;
  visibility: Visibility;
}

interface ListDetailsFormProps {
  initial: ListDetails;
  submitLabel: string;
  /** Saves the details; resolves to false when that failed. */
  onSubmit: (details: ListDetails) => Promise<boolean>;
  onCancel: () => void;
}

/** The title, description and visibility of a custom list (FR-LIST-003, FR-LIST-005). */
export function ListDetailsForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: ListDetailsFormProps) {
  const t = useTranslations('lists.form');
  const id = useId();
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description ?? '');
  const [visibility, setVisibility] = useState<Visibility>(initial.visibility);
  const [problem, setProblem] = useState<'title_required' | 'failed' | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      setProblem('title_required');
      return;
    }
    setProblem(null);
    startTransition(async () => {
      const saved = await onSubmit({
        title: title.trim(),
        description: description.trim() || null,
        visibility,
      });
      if (!saved) setProblem('failed');
    });
  }

  const invalidTitle = problem === 'title_required';

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-title`}>{t('title')}</Label>
        <Input
          id={`${id}-title`}
          value={title}
          maxLength={maxListTitleLength}
          onChange={(event) => {
            setTitle(event.target.value);
            if (invalidTitle) setProblem(null);
          }}
          aria-invalid={invalidTitle || undefined}
          aria-describedby={`${id}-problem`}
          className="h-9"
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-2">
          <Label htmlFor={`${id}-description`}>{t('description')}</Label>
          {/* How much room is left, once the description gets near its limit. */}
          {description.length > maxListDescriptionLength * 0.8 && (
            <span className="text-xs text-muted-foreground tabular-nums">
              {description.length}/{maxListDescriptionLength}
            </span>
          )}
        </div>
        <textarea
          id={`${id}-description`}
          value={description}
          maxLength={maxListDescriptionLength}
          rows={3}
          placeholder={t('descriptionHint')}
          onChange={(event) => setDescription(event.target.value)}
          className="min-h-20 resize-y rounded-lg border border-input bg-transparent px-2.5 py-2 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
        />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">{t('visibility')}</span>
        <SegmentedChoice
          label={t('visibility')}
          options={visibilities}
          value={visibility}
          onChange={setVisibility}
          optionLabel={(option) => t(option)}
          optionIcon={(option) => visibilityIcons[option]}
        />
        <p className="text-sm text-muted-foreground">
          {t(visibility === 'public' ? 'publicNote' : 'privateNote')}
        </p>
      </div>

      <p id={`${id}-problem`} role="alert" className="text-sm text-destructive empty:hidden">
        {problem && t(`problem.${problem}`)}
      </p>

      <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" size="lg" onClick={onCancel}>
          {t('cancel')}
        </Button>
        <Button type="submit" size="lg" disabled={pending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
