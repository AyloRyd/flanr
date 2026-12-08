import { describe, expect, it } from 'vitest';
import { cityEmblem, commonsImageUrl, type CommonsFileRow } from './city-emblems.ts';

function file(fields: Partial<CommonsFileRow> = {}): CommonsFileRow {
  return {
    name: 'Flagge Köln.svg',
    missing: false,
    currentName: 'Flagge Köln.svg',
    licenceCode: 'pd',
    licenceName: 'Public domain',
    licenceUrl: null,
    author: 'Jürgen Krause',
    attributionRequired: false,
    restrictions: ['insignia'],
    mime: 'image/svg+xml',
    width: 500,
    height: 300,
    ...fields,
  };
}

describe('cityEmblem (FR-CITY-012, BR-018)', () => {
  it('shows a file under an allowed licence with its author and licence', () => {
    expect(cityEmblem(file())).toEqual({
      status: 'available',
      imageUrl:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/Flagge_K%C3%B6ln.svg/250px-Flagge_K%C3%B6ln.svg.png',
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Flagge_K%C3%B6ln.svg',
      width: 500,
      height: 300,
      licence: { name: 'Public domain', url: null },
      author: 'Jürgen Krause',
      attributionRequired: false,
      insignia: true,
    });
  });

  it('says there is no image when the city has none or Commons lost the file', () => {
    expect(cityEmblem(null)).toEqual({ status: 'none' });
    expect(cityEmblem(file({ missing: true }))).toEqual({ status: 'none' });
  });

  it('does not show a file whose licence does not allow it', () => {
    expect(cityEmblem(file({ licenceCode: 'gfdl', licenceName: 'GFDL' }))).toEqual({
      status: 'notLicensed',
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Flagge_K%C3%B6ln.svg',
    });
  });

  it('links a renamed file under its current name', () => {
    const emblem = cityEmblem(file({ name: 'Old name.svg', currentName: 'Flagge Köln.svg' }));

    expect(emblem).toMatchObject({
      pageUrl: 'https://commons.wikimedia.org/wiki/File:Flagge_K%C3%B6ln.svg',
    });
  });
});

describe('commonsImageUrl', () => {
  it('uses a small raster file as it is, since Wikimedia does not enlarge files', () => {
    expect(commonsImageUrl('Wappen Dorf.png', 200)).toMatch(
      /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/[\da-f]\/[\da-f]{2}\/Wappen_Dorf\.png$/,
    );
  });

  it('asks for a picture of a larger raster file in the standard width', () => {
    expect(commonsImageUrl('Wappen Dorf.png', 1200)).toMatch(
      /\/thumb\/.+\/250px-Wappen_Dorf\.png$/,
    );
  });
});
