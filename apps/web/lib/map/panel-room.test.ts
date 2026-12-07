import { describe, expect, it } from 'vitest';
import { coveredRoom, fitPadding, panelRoom, type Box } from './panel-room.ts';

const box = (left: number, top: number, right: number, bottom: number): Box => ({
  left,
  top,
  right,
  bottom,
});

describe('the room of the city panel on the map (FR-MAP-004)', () => {
  it('is at the right of wide screens', () => {
    expect(panelRoom(1280, 800)).toEqual({ top: 0, bottom: 0, left: 0, right: 428 });
  });

  it('is at the bottom of phones', () => {
    expect(panelRoom(412, 900)).toEqual({ top: 0, bottom: 450, left: 0, right: 0 });
  });
});

describe('the room that the bars over the map cover (§6.1)', () => {
  const searchBar = box(12, 12, 396, 68);
  const buttons = box(800, 12, 840, 170);

  it('keeps a search bar at the top left out from the top', () => {
    expect(coveredRoom(1280, 800, [searchBar])).toEqual({
      top: 68,
      bottom: 0,
      left: 0,
      right: 428,
    });
  });

  it('keeps a column of buttons beside the panel out from the right', () => {
    expect(coveredRoom(1280, 800, [buttons]).right).toBe(480);
  });

  it('keeps an open left panel out from the left', () => {
    expect(coveredRoom(1280, 800, [box(12, 68, 396, 788)]).left).toBe(396);
  });

  it('ignores a bar that lies where the panel already is', () => {
    expect(coveredRoom(1280, 800, [box(1000, 12, 1040, 60)])).toEqual(panelRoom(1280, 800));
  });

  it('fits a boundary of a phone below the search bar and above the panel', () => {
    expect(fitPadding(412, 900, 24, [box(12, 12, 400, 64)])).toEqual({
      top: 88,
      bottom: 474,
      left: 24,
      right: 24,
    });
  });
});
