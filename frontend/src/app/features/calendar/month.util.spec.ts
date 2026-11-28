import { addMonths, buildMonth, monthRange, parseMonthParam, todayIso } from './month.util';

describe('month utilities', () => {
  it('builds whole Sunday-first weeks around September 2026', () => {
    const weeks = buildMonth({ year: 2026, month: 9 });
    expect(weeks).toHaveLength(5);
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0][0]).toEqual({ date: '2026-08-30', day: 30, inMonth: false });
    expect(weeks[0][2]).toEqual({ date: '2026-09-01', day: 1, inMonth: true });
    expect(weeks[4][6].date).toBe('2026-10-03');
  });

  it('needs only four weeks for February 2026 and handles leap years', () => {
    expect(buildMonth({ year: 2026, month: 2 })).toHaveLength(4);
    const leap = buildMonth({ year: 2028, month: 2 }).flat().filter((d) => d.inMonth);
    expect(leap).toHaveLength(29);
    expect(monthRange({ year: 2028, month: 2 })).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  });

  it('crosses year boundaries and stays within the supported years', () => {
    expect(addMonths({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(addMonths({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
    expect(addMonths({ year: 2100, month: 12 }, 1)).toEqual({ year: 2100, month: 12 });
    expect(addMonths({ year: 1900, month: 1 }, -1)).toEqual({ year: 1900, month: 1 });
  });

  it('reads only valid month parameters', () => {
    expect(parseMonthParam('2026-09')).toEqual({ year: 2026, month: 9 });
    for (const bad of [null, '2026-13', '2026-9', 'abc', '1800-01']) {
      expect(parseMonthParam(bad)).toBeNull();
    }
  });

  it('uses the local calendar day for today', () => {
    // 00:30 local time must not move to the previous day.
    expect(todayIso(new Date(2026, 0, 1, 0, 30))).toBe('2026-01-01');
  });
});
