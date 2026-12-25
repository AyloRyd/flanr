import { describe, expect, it } from 'vitest';
import { flagEmoji } from './flag.ts';

describe('flagEmoji', () => {
  it('turns a country code into its flag', () => {
    expect(flagEmoji('DE')).toBe('🇩🇪');
    expect(flagEmoji('ua')).toBe('🇺🇦');
  });

  it('gives nothing for what is not a country code', () => {
    expect(flagEmoji('')).toBe('');
    expect(flagEmoji('DEU')).toBe('');
  });
});
