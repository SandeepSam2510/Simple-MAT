import { MONTH_NAMES } from '../../shared/date/date-format';

export const MIN_YEAR = 1900;
export const MAX_YEAR = 2100;

export interface YearMonth {
  year: number;
  /** 1 to 12 */
  month: number;
}

export interface CalendarDay {
  /** YYYY-MM-DD */
  date: string;
  day: number;
  inMonth: boolean;
}

/** Whole Sunday-first weeks covering the month. All arithmetic is in UTC. */
export function buildMonth({ year, month }: YearMonth): CalendarDay[][] {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const leading = first.getUTCDay();
  const cells = Math.ceil((leading + daysInMonth) / 7) * 7;

  const weeks: CalendarDay[][] = [];
  for (let i = 0; i < cells; i++) {
    const current = new Date(Date.UTC(year, month - 1, 1 - leading + i));
    if (i % 7 === 0) {
      weeks.push([]);
    }
    weeks[weeks.length - 1].push({
      date: current.toISOString().slice(0, 10),
      day: current.getUTCDate(),
      inMonth: current.getUTCMonth() === month - 1,
    });
  }
  return weeks;
}

export function monthRange({ year, month }: YearMonth): { from: string; to: string } {
  const prefix = toMonthParam({ year, month });
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return { from: `${prefix}-01`, to: `${prefix}-${last}` };
}

export function addMonths({ year, month }: YearMonth, delta: number): YearMonth {
  const index = year * 12 + (month - 1) + delta;
  const clamped = Math.min(Math.max(index, MIN_YEAR * 12), MAX_YEAR * 12 + 11);
  return { year: Math.floor(clamped / 12), month: (clamped % 12) + 1 };
}

export function toMonthParam({ year, month }: YearMonth): string {
  return `${year}-${String(month).padStart(2, '0')}`;
}

export function parseMonthParam(value: string | null): YearMonth | null {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value ?? '');
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  return year >= MIN_YEAR && year <= MAX_YEAR ? { year, month: Number(match[2]) } : null;
}

export function monthLabel({ year, month }: YearMonth): string {
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

/** Today in the viewer's own time zone. */
export function todayIso(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
