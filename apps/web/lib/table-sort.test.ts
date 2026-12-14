import { describe, expect, it } from 'vitest';
import { nextSort } from './table-sort.ts';

describe('sorting a table by its headers (FR-STAT-007)', () => {
  it('sorts numbers the largest first, then the smallest, then back to the usual order', () => {
    const first = nextSort(null, 'visits', true);
    expect(first).toEqual({ column: 'visits', descending: true });
    const second = nextSort(first, 'visits', true);
    expect(second).toEqual({ column: 'visits', descending: false });
    expect(nextSort(second, 'visits', true)).toBeNull();
  });

  it('sorts names from A first, and starts afresh on another column', () => {
    const byName = nextSort(null, 'city', false);
    expect(byName).toEqual({ column: 'city', descending: false });
    expect(nextSort(byName, 'population', true)).toEqual({
      column: 'population',
      descending: true,
    });
  });
});
