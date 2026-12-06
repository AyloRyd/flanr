import { describe, expect, it } from 'vitest';
import { isSwipeUp, swipeDistance } from './swipe.ts';

describe('swipe up on the city panel (FR-MAP-004)', () => {
  it('counts a finger moved far enough up', () => {
    expect(isSwipeUp({ x: 100, y: 400 }, { x: 110, y: 400 - swipeDistance })).toBe(true);
  });

  it('does not count a short move, a tap or a move down', () => {
    expect(isSwipeUp({ x: 100, y: 400 }, { x: 100, y: 400 - swipeDistance + 1 })).toBe(false);
    expect(isSwipeUp({ x: 100, y: 400 }, { x: 100, y: 400 })).toBe(false);
    expect(isSwipeUp({ x: 100, y: 400 }, { x: 100, y: 500 })).toBe(false);
  });

  it('does not count a move that goes more sideways than up', () => {
    expect(isSwipeUp({ x: 100, y: 400 }, { x: 260, y: 300 })).toBe(false);
  });
});
