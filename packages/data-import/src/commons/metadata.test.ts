import { describe, expect, it } from 'vitest';
import { parseCommonsPage, plainText } from './metadata.ts';

describe('parseCommonsPage (NFR-LIC-003)', () => {
  it('reads the licence, the author and the restrictions', () => {
    const file = parseCommonsPage('Flag of Berlin.svg', {
      title: 'File:Flag of Berlin.svg',
      imageinfo: [
        {
          mime: 'image/svg+xml',
          width: 1000,
          height: 600,
          extmetadata: {
            License: { value: 'pd' },
            LicenseShortName: { value: 'Public domain' },
            Artist: { value: '<a href="//commons.wikimedia.org/wiki/User:A">Anna</a>' },
            AttributionRequired: { value: 'false' },
            Restrictions: { value: 'insignia' },
          },
        },
      ],
    });

    expect(file).toEqual({
      name: 'Flag of Berlin.svg',
      missing: false,
      currentName: 'Flag of Berlin.svg',
      licenceCode: 'pd',
      licenceName: 'Public domain',
      licenceUrl: null,
      author: 'Anna',
      attributionRequired: false,
      restrictions: ['insignia'],
      mime: 'image/svg+xml',
      width: 1000,
      height: 600,
    });
  });

  it('marks a file that Commons does not have', () => {
    const file = parseCommonsPage('Gone.svg', { title: 'File:Gone.svg', missing: true });

    expect(file).toMatchObject({ name: 'Gone.svg', missing: true, licenceCode: null });
  });

  it('requires attribution unless Commons says otherwise', () => {
    const file = parseCommonsPage('A.svg', { title: 'File:A.svg', imageinfo: [{}] });

    expect(file.attributionRequired).toBe(true);
  });
});

describe('plainText', () => {
  it('joins the items of a list and decodes entities', () => {
    expect(
      plainText(
        '<ul><li>Flaggenentwurf: unbekannt</li>\n<li>diese Datei: <a href="x">Jwnabd</a> &amp; B&#252;rger</li></ul>',
      ),
    ).toBe('Flaggenentwurf: unbekannt; diese Datei: Jwnabd & Bürger');
  });

  it('gives null for an empty author', () => {
    expect(plainText('<span> </span>')).toBeNull();
  });
});
