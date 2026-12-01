import { describe, expect, it } from 'vitest';
import { fitPadding, panelRoom } from './panel-room.ts';

describe('the room of the city panel on the map (FR-MAP-004)', () => {
  it('is at the right of wide screens', () => {
    expect(panelRoom(1280, 800)).toEqual({ top: 0, bottom: 0, left: 0, right: 428 });
  });

  it('is at the bottom of phones, below the search bar', () => {
    expect(panelRoom(412, 900)).toEqual({ top: 64, bottom: 450, left: 0, right: 0 });
  });

  it('fits a boundary above the panel of a phone, not behind it', () => {
    expect(fitPadding(412, 900, 24)).toEqual({ top: 88, bottom: 474, left: 24, right: 24 });
  });
});
