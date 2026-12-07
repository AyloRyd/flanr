import { describe, expect, it } from 'vitest';
import { isCommonsLicenceAllowed } from './city-emblem.ts';

describe('isCommonsLicenceAllowed (BR-018)', () => {
  it.each([
    ['pd', 'Public domain'],
    ['cc0', 'CC0'],
    ['pd-old', null],
    ['cc-by-4.0', 'CC BY 4.0'],
    ['cc-by-2.5', 'CC BY 2.5'],
    ['cc-by-sa-4.0', 'CC BY-SA 4.0'],
    ['cc-by-sa-3.0-de', 'CC BY-SA 3.0 de'],
  ])('allows %s', (code, name) => {
    expect(isCommonsLicenceAllowed({ code, name })).toBe(true);
  });

  it.each([
    ['gfdl', 'GFDL'],
    ['fal', 'FAL'],
    ['cc-by-nc-4.0', 'CC BY-NC 4.0'],
    ['attribution', 'Attribution'],
    [null, null],
  ])('does not allow %s', (code, name) => {
    expect(isCommonsLicenceAllowed({ code, name })).toBe(false);
  });

  it('falls back to the licence name when there is no code', () => {
    expect(isCommonsLicenceAllowed({ code: null, name: 'Public domain' })).toBe(true);
    expect(isCommonsLicenceAllowed({ code: null, name: 'CC BY-SA 3.0' })).toBe(true);
    expect(isCommonsLicenceAllowed({ code: null, name: 'GFDL' })).toBe(false);
  });
});
