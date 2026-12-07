import type { CityDetails, CityEmblem as Emblem } from '@flanr/shared';
import { ImageOff } from 'lucide-react';
import { useTranslations } from 'next-intl';

type EmblemKind = 'flag' | 'coatOfArms';

/**
 * The flag and the coat of arms of a city from Wikimedia Commons, each with the author and the
 * licence its licence asks for, or a placeholder that says why there is no picture
 * (FR-CITY-012, BR-018, NFR-LIC-003).
 */
export function CityEmblems({ city }: { city: CityDetails }) {
  const t = useTranslations('city.emblems');

  return (
    <section aria-labelledby="emblems" className="rounded-2xl border p-6">
      <h2 id="emblems" className="text-lg font-semibold">
        {t('title')}
      </h2>
      <div className="mt-3 grid grid-cols-2 gap-4">
        <EmblemFigure kind="flag" emblem={city.flag} />
        <EmblemFigure kind="coatOfArms" emblem={city.coatOfArms} />
      </div>
    </section>
  );
}

function EmblemFigure({ kind, emblem }: { kind: EmblemKind; emblem: Emblem }) {
  const t = useTranslations('city.emblems');

  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <div className="flex h-24 items-center justify-center rounded-xl bg-secondary/50 p-2">
        {emblem.status === 'available' ? (
          // A plain img: Wikimedia already serves a picture of the right size, which the image
          // optimisation of Next.js would only fetch and serve again.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={emblem.imageUrl}
            alt={t(`alt.${kind}`)}
            className="max-h-full max-w-full object-contain"
            loading="lazy"
          />
        ) : (
          <ImageOff aria-hidden className="size-6 text-muted-foreground" />
        )}
      </div>
      <figcaption className="text-xs text-muted-foreground">
        <span className="block font-medium text-foreground">{t(kind)}</span>
        <EmblemCaption kind={kind} emblem={emblem} />
      </figcaption>
    </figure>
  );
}

function EmblemCaption({ kind, emblem }: { kind: EmblemKind; emblem: Emblem }) {
  const t = useTranslations('city.emblems');

  if (emblem.status === 'none') return <span>{t(`none.${kind}`)}</span>;
  if (emblem.status === 'notLicensed') {
    return (
      <span>
        {t(`notLicensed.${kind}`)}{' '}
        <a href={emblem.pageUrl} target="_blank" rel="noreferrer" className="underline">
          {t('onCommons')}
        </a>
      </span>
    );
  }

  const licence = emblem.licence.url ? (
    <a href={emblem.licence.url} target="_blank" rel="noreferrer" className="underline">
      {emblem.licence.name}
    </a>
  ) : (
    emblem.licence.name
  );
  return (
    <span className="break-words">
      {emblem.author && <>{emblem.author}, </>}
      {licence},{' '}
      <a href={emblem.pageUrl} target="_blank" rel="noreferrer" className="underline">
        {t('onCommons')}
      </a>
      {emblem.insignia && <span className="block">{t('insignia')}</span>}
    </span>
  );
}
