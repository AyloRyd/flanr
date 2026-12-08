import { z } from 'zod';

/**
 * A flag or a coat of arms of a city, with what its licence asks to be shown (FR-CITY-012,
 * BR-018, NFR-LIC-003):
 * - none: the source has no image for the city;
 * - notLicensed: the file exists on Wikimedia Commons, but its licence does not allow Flanr to
 *   show it;
 * - available: the file can be shown, with its author and licence.
 */
export const cityEmblemSchema = z.discriminatedUnion('status', [
  z.object({ status: z.literal('none') }),
  z.object({
    status: z.literal('notLicensed'),
    /** The file's page on Wikimedia Commons. */
    pageUrl: z.string(),
  }),
  z.object({
    status: z.literal('available'),
    /** A picture of the file small enough for the city page, served by Wikimedia. */
    imageUrl: z.string(),
    /** The file's page on Wikimedia Commons, which has its full licence and history. */
    pageUrl: z.string(),
    width: z.number().int().nullable(),
    height: z.number().int().nullable(),
    licence: z.object({ name: z.string(), url: z.string().nullable() }),
    /** Plain text. Null when Commons names no author. */
    author: z.string().nullable(),
    attributionRequired: z.boolean(),
    /** An official symbol whose use is restricted by law, apart from its copyright. */
    insignia: z.boolean(),
  }),
]);

export type CityEmblem = z.infer<typeof cityEmblemSchema>;

/** A Commons licence as the file's metadata gives it: a code such as cc-by-sa-4.0 and a name. */
export interface CommonsLicence {
  code: string | null;
  name: string | null;
}

const publicDomainCodes = new Set(['pd', 'cc0', 'cc-zero', 'cc-pd']);

/**
 * Whether Flanr may show a file under this licence (BR-018): public domain and CC0, and CC BY
 * and CC BY-SA in any version or port. Anything else, GFDL alone included, is not shown.
 */
export function isCommonsLicenceAllowed({ code, name }: CommonsLicence): boolean {
  const normalisedCode = code?.trim().toLowerCase() ?? '';
  if (publicDomainCodes.has(normalisedCode) || normalisedCode.startsWith('pd-')) return true;
  if (/^cc-by(-sa)?-\d/.test(normalisedCode)) return true;

  // Some files carry only a licence name.
  const normalisedName = name?.trim() ?? '';
  return /^(public domain|cc0\b|cc by(-sa)? \d)/i.test(normalisedName);
}
