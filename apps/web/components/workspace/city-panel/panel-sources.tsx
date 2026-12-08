import type { CityDetails, CityEmblem } from '@flanr/shared';
import { useTranslations } from 'next-intl';

type EmblemKind = 'flag' | 'coatOfArms';

/**
 * The small print under the panel: where the flag and the coat of arms come from, with the
 * author and licence their licence asks for, or that Flanr has no right to show them
 * (FR-CITY-012, BR-018, NFR-LIC-003). A flag or coat of arms the source does not have has no
 * line, and with neither there is no small print at all.
 */
export function PanelSources({ city }: { city: CityDetails }) {
  const t = useTranslations('city.emblems');
  if (city.flag.status === 'none' && city.coatOfArms.status === 'none') return null;

  return (
    <footer className="flex flex-col gap-1.5 border-t pt-4 text-xs text-muted-foreground">
      <h2 className="font-medium text-foreground">{t('sources')}</h2>
      <EmblemSource kind="flag" emblem={city.flag} />
      <EmblemSource kind="coatOfArms" emblem={city.coatOfArms} />
    </footer>
  );
}

function EmblemSource({ kind, emblem }: { kind: EmblemKind; emblem: CityEmblem }) {
  const t = useTranslations('city.emblems');
  const label = <span className="text-foreground">{t(kind)}:</span>;
  const commons = (url: string) => (
    <a href={url} target="_blank" rel="noreferrer" className="underline hover:text-foreground">
      {t('onCommons')}
    </a>
  );

  if (emblem.status === 'none') return null;
  if (emblem.status === 'notLicensed') {
    return (
      <p>
        {label} {t(`notLicensed.${kind}`)} {commons(emblem.pageUrl)}
      </p>
    );
  }
  return (
    <p className="break-words">
      {label} {emblem.author && <>{emblem.author}, </>}
      {emblem.licence.url ? (
        <a
          href={emblem.licence.url}
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-foreground"
        >
          {emblem.licence.name}
        </a>
      ) : (
        emblem.licence.name
      )}
      , {commons(emblem.pageUrl)}
      {emblem.insignia && <>. {t('insignia')}</>}
    </p>
  );
}
