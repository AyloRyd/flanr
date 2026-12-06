'use client';

import type { CityDetails } from '@flanr/shared';
import { Check, Copy, Share2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useCityLinks } from '@/components/city/city-links';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

/** How long a link shows that it was copied, in milliseconds. */
const copiedFor = 2000;

/**
 * An icon that opens the links of a city to copy (FR-CITY-011): its page in Flanr, which anyone
 * can open, and the links of FR-CITY-009.
 */
export function CityShare({ city }: { city: CityDetails }) {
  const t = useTranslations('city.share');
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState('');
  const external = useCityLinks(city);

  const links = [
    { key: 'flanr', label: t('page'), url: `${origin}/cities/${city.id}` },
    ...external,
  ];

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t('open')}
        title={t('open')}
        onClick={() => {
          // The address of the site, known only in the browser.
          setOrigin(window.location.origin);
          setOpen(true);
        }}
      >
        <Share2 />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{t('title', { city: city.name })}</DialogTitle>
          </DialogHeader>
          {/* min-w-0: long addresses are cut, not widening the dialog. */}
          <ul className="flex min-w-0 flex-col gap-2">
            {links.map((link) => (
              <li key={link.key} className="min-w-0">
                <CopyRow label={link.label} url={link.url} />
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}

function CopyRow({ label, url }: { label: string; url: string }) {
  const t = useTranslations('city.share');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), copiedFor);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <div className="flex items-center gap-3 rounded-lg border p-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{label}</p>
        <p className="truncate text-xs text-muted-foreground">{url}</p>
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label={copied ? t('copied', { link: label }) : t('copy', { link: label })}
        title={copied ? t('copied', { link: label }) : t('copy', { link: label })}
        onClick={() => {
          void navigator.clipboard.writeText(url).then(() => setCopied(true));
        }}
      >
        {copied ? <Check /> : <Copy />}
      </Button>
    </div>
  );
}
