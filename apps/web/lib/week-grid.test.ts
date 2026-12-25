import { describe, expect, it } from 'vitest';
import { visitLevel, weekGrid } from './week-grid';

describe('trip calendar grid (FR-STAT-003)', () => {
  it('puts the days in weeks from Monday to Sunday, empty outside the range', () => {
    // 1 May 2026 is a Friday, 10 May a Sunday.
    const { weeks } = weekGrid('2026-05-01', '2026-05-11', new Map(), '2026-01-01');

    expect(weeks).toHaveLength(3);
    expect(weeks[0]?.map((day) => day?.date ?? null)).toEqual([
      null,
      null,
      null,
      null,
      '2026-05-01',
      '2026-05-02',
      '2026-05-03',
    ]);
    expect(weeks[2]?.map((day) => day?.date ?? null)).toEqual([
      '2026-05-11',
      null,
      null,
      null,
      null,
      null,
      null,
    ]);
  });

  it('colours a day by its visits, stronger for more of them', () => {
    const visits = new Map([['2026-05-10', [1, 2]]]);
    const day = weekGrid('2026-05-10', '2026-05-10', visits, '2026-01-01').weeks[0]?.[6];

    expect(day).toMatchObject({ date: '2026-05-10', cityIds: [1, 2], level: 2 });
    expect(visitLevel(9)).toBe(4);
  });

  it('places no visits before the calendar starts, where a day may hide undated ones', () => {
    const visits = new Map([
      ['2026-05-02', [1]],
      ['2026-05-04', [2]],
    ]);
    const days = weekGrid('2026-05-01', '2026-05-04', visits, '2026-05-03').weeks.flat();

    expect(days.find((day) => day?.date === '2026-05-02')).toMatchObject({
      covered: false,
      cityIds: [],
    });
    expect(days.find((day) => day?.date === '2026-05-04')).toMatchObject({
      covered: true,
      cityIds: [2],
    });
  });

  it('marks the week in which each month starts', () => {
    const { monthStarts } = weekGrid('2026-04-20', '2026-06-02', new Map(), null);

    expect(monthStarts).toEqual([
      { month: '2026-04', week: 0 },
      { month: '2026-05', week: 1 },
      { month: '2026-06', week: 6 },
    ]);
  });
});
