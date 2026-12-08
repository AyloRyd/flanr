import { createHash } from 'node:crypto';
import { isCommonsLicenceAllowed, type CityEmblem } from '@flanr/shared';

/** Our copy of a Commons file's licence and author, as the city query reads it. */
export interface CommonsFileRow {
  name: string;
  missing: boolean;
  currentName: string | null;
  licenceCode: string | null;
  licenceName: string | null;
  licenceUrl: string | null;
  author: string | null;
  attributionRequired: boolean;
  restrictions: string[];
  mime: string | null;
  width: number | null;
  height: number | null;
}

/**
 * Wikimedia renders pictures of a file in a few standard widths; other widths may be refused.
 * 250 px is sharp enough for a flag or a coat of arms on the city page, also on dense screens.
 */
export const thumbnailWidth = 250;

/**
 * What the city page shows for a flag or a coat of arms (FR-CITY-012, BR-018). A file that the
 * city names but Commons does not have, or that was not fetched yet, counts as no image.
 */
export function cityEmblem(file: CommonsFileRow | null): CityEmblem {
  if (!file || file.missing) return { status: 'none' };

  const name = file.currentName ?? file.name;
  const pageUrl = commonsPageUrl(name);
  const licence = { code: file.licenceCode, name: file.licenceName };
  if (!isCommonsLicenceAllowed(licence)) return { status: 'notLicensed', pageUrl };

  return {
    status: 'available',
    imageUrl: commonsImageUrl(name, file.width),
    pageUrl,
    width: file.width,
    height: file.height,
    licence: { name: file.licenceName ?? file.licenceCode ?? '', url: file.licenceUrl },
    author: file.author,
    attributionRequired: file.attributionRequired,
    insignia: file.restrictions.includes('insignia'),
  };
}

function commonsPageUrl(name: string): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(underscored(name))}`;
}

/**
 * The address of the file's picture on upload.wikimedia.org, which lies under the MD5 hash of the
 * file name. Vector files are drawn as PNG; a raster file no wider than the picture is used as it is,
 * since Wikimedia does not enlarge files.
 */
export function commonsImageUrl(name: string, width: number | null): string {
  const file = underscored(name);
  const hash = createHash('md5').update(file).digest('hex');
  const path = `${hash[0]}/${hash.slice(0, 2)}/${encodeURIComponent(file)}`;
  const isVector = /\.svg$/i.test(file);
  if (!isVector && width !== null && width <= thumbnailWidth) {
    return `https://upload.wikimedia.org/wikipedia/commons/${path}`;
  }
  const suffix = isVector ? '.png' : '';
  return `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${thumbnailWidth}px-${encodeURIComponent(file)}${suffix}`;
}

function underscored(name: string): string {
  return name.replaceAll(' ', '_');
}
