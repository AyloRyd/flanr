'use client';

import { Check, Link as LinkIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

/** How long the button says that the link was copied, in milliseconds. */
const copiedFor = 2000;

/**
 * Copies the link of the city page to the clipboard (FR-CITY-011). The link is to the full city
 * page, which anyone can open, also from the city panel of the map.
 */
export function CopyLinkButton({ path }: { path: string }) {
  const t = useTranslations('city');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), copiedFor);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      className="inline-flex items-center gap-2 underline-offset-4 hover:underline"
      onClick={() => {
        void navigator.clipboard
          .writeText(new URL(path, window.location.origin).toString())
          .then(() => setCopied(true));
      }}
    >
      {copied ? t('linkCopied') : t('copyLink')}
      {copied ? (
        <Check className="size-4 text-muted-foreground" aria-hidden />
      ) : (
        <LinkIcon className="size-4 text-muted-foreground" aria-hidden />
      )}
    </button>
  );
}
