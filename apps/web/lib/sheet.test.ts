import { describe, expect, it } from 'vitest';
import { draggedHeight, isFlickUp, minSheetHeight, reachesExpand } from './sheet.ts';

describe('the city panel as a sheet on phones (FR-MAP-004)', () => {
  it('follows the finger up and down', () => {
    expect(draggedHeight(400, 500, 300, 800)).toBe(600);
    expect(draggedHeight(400, 500, 600, 800)).toBe(300);
  });

  it('stays between a small height and the whole screen', () => {
    expect(draggedHeight(400, 500, 0, 800)).toBe(800);
    expect(draggedHeight(400, 500, 900, 800)).toBe(minSheetHeight);
  });

  it('expands on its own from 90% of the screen', () => {
    expect(reachesExpand(720, 800)).toBe(true);
    expect(reachesExpand(719, 800)).toBe(false);
  });

  it('expands after a quick flick up, not after a slow drag or a move down', () => {
    expect(isFlickUp(80, 80)).toBe(true);
    expect(isFlickUp(80, 400)).toBe(false);
    expect(isFlickUp(-80, 50)).toBe(false);
    expect(isFlickUp(80, 0)).toBe(false);
  });
});
