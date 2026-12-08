/** The licence and author of a Wikimedia Commons file, ready to be stored (NFR-LIC-003). */
export interface CommonsFile {
  /** File name without the "File:" prefix, with spaces, as Wikidata holds it. */
  name: string;
  /** True when Commons has no such file. */
  missing: boolean;
  /** The name the file has now, which differs from name when the file was renamed. */
  currentName: string | null;
  licenceCode: string | null;
  licenceName: string | null;
  licenceUrl: string | null;
  author: string | null;
  attributionRequired: boolean;
  /** Restrictions besides copyright, such as insignia. */
  restrictions: string[];
  mime: string | null;
  width: number | null;
  height: number | null;
}

/** The fields of the Commons extmetadata that are read; each is { value } in the response. */
export const extmetadataFields = [
  'License',
  'LicenseShortName',
  'LicenseUrl',
  'Artist',
  'AttributionRequired',
  'Restrictions',
] as const;

type ExtmetadataField = (typeof extmetadataFields)[number];

export interface CommonsPageJson {
  title: string;
  missing?: boolean;
  invalid?: boolean;
  imageinfo?: {
    mime?: string;
    width?: number;
    height?: number;
    extmetadata?: Partial<Record<ExtmetadataField, { value: unknown }>>;
  }[];
}

export function parseCommonsPage(name: string, page: CommonsPageJson | undefined): CommonsFile {
  const info = page?.imageinfo?.[0];
  if (!page || page.missing || page.invalid || !info) return missingFile(name);

  const field = (key: ExtmetadataField) => {
    const value = info.extmetadata?.[key]?.value;
    return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
  };
  return {
    name,
    missing: false,
    currentName: page.title.replace(/^File:/, ''),
    licenceCode: field('License'),
    licenceName: field('LicenseShortName'),
    licenceUrl: field('LicenseUrl'),
    author: plainText(field('Artist')),
    // Commons says "false" only for files that need no attribution, such as public domain ones.
    attributionRequired: field('AttributionRequired') !== 'false',
    restrictions: (field('Restrictions') ?? '').split('|').filter(Boolean),
    mime: info.mime ?? null,
    width: info.width ?? null,
    height: info.height ?? null,
  };
}

function missingFile(name: string): CommonsFile {
  return {
    name,
    missing: true,
    currentName: null,
    licenceCode: null,
    licenceName: null,
    licenceUrl: null,
    author: null,
    attributionRequired: true,
    restrictions: [],
    mime: null,
    width: null,
    height: null,
  };
}

const entities: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
};

/**
 * The author as plain text. Commons gives it as HTML: links to user pages, and sometimes a list
 * of who did what, whose items are joined with semicolons.
 */
export function plainText(html: string | null): string | null {
  if (html === null) return null;
  const text = html
    .replace(/<\/li>\s*<li[^>]*>/gi, '; ')
    .replace(/<br\s*\/?>/gi, '; ')
    .replace(/<[^>]*>/g, '')
    .replace(/&(#\d+|#x[\da-f]+|[a-z]+);/gi, (match, entity: string) => {
      if (entity.startsWith('#x')) return String.fromCodePoint(parseInt(entity.slice(2), 16));
      if (entity.startsWith('#')) return String.fromCodePoint(Number(entity.slice(1)));
      return entities[entity.toLowerCase()] ?? match;
    })
    .replace(/\s+/g, ' ')
    .trim();
  return text === '' ? null : text;
}
