import { addDays, friendlyDate, isDateKey, monthGrid } from './dates';

describe('dates', () => {
  it('validates keys', () => {
    expect(isDateKey('2026-12-07')).toBe(true);
    expect(isDateKey('2026-02-30')).toBe(false);
    expect(isDateKey('nope')).toBe(false);
  });

  it('adds days across month boundaries', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('builds a 6-week grid starting on Sunday', () => {
    const grid = monthGrid({ year: 2026, month: 11 }); // Dec 2026 starts on a Tuesday
    expect(grid).toHaveLength(42);
    expect(grid[0].key).toBe('2026-11-29');
    expect(grid[2]).toEqual({ key: '2026-12-01', day: 1, inMonth: true });
  });

  it('labels nearby days', () => {
    expect(friendlyDate('2026-12-07', '2026-12-07')).toBe('Today');
    expect(friendlyDate('2026-12-08', '2026-12-07')).toBe('Tomorrow');
  });
});
