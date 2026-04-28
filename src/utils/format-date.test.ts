import { describe, it, expect } from 'vitest';
import { formatIST, formatISTWithTime, timeAgo, formatDateRange } from './format-date';

describe('formatIST', () => {
  it('formats ISO string', () => {
    const result = formatIST('2026-04-15T10:30:00Z');
    expect(result).toMatch(/15 Apr 2026/);
  });

  it('formats Date object', () => {
    const result = formatIST(new Date('2026-01-01'));
    expect(result).toMatch(/01 Jan 2026/);
  });

  it('returns dash for null', () => {
    expect(formatIST(null)).toBe('—');
  });

  it('returns dash for undefined', () => {
    expect(formatIST(undefined)).toBe('—');
  });

  it('returns dash for invalid date', () => {
    expect(formatIST('not-a-date')).toBe('—');
  });
});

describe('formatISTWithTime', () => {
  it('includes time component', () => {
    const result = formatISTWithTime('2026-04-15T10:30:00Z');
    expect(result).toContain('2026');
    expect(result).toMatch(/\d{1,2}:\d{2}/);
  });

  it('returns dash for null', () => {
    expect(formatISTWithTime(null)).toBe('—');
  });
});

describe('timeAgo', () => {
  it('returns "just now" for recent timestamps', () => {
    const now = new Date().toISOString();
    expect(timeAgo(now)).toBe('just now');
  });

  it('returns minutes ago', () => {
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    expect(timeAgo(fiveMinAgo)).toBe('5m ago');
  });

  it('returns hours ago', () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    expect(timeAgo(twoHoursAgo)).toBe('2h ago');
  });

  it('returns days ago', () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
    expect(timeAgo(threeDaysAgo)).toBe('3d ago');
  });

  it('returns dash for null', () => {
    expect(timeAgo(null)).toBe('—');
  });
});

describe('formatDateRange', () => {
  it('formats a range', () => {
    const result = formatDateRange('2026-01-01', '2026-12-31');
    expect(result).toContain('01 Jan 2026');
    expect(result).toContain('31 Dec 2026');
    expect(result).toContain('—');
  });

  it('handles null start or end', () => {
    const result = formatDateRange(null, '2026-12-31');
    expect(result).toContain('—');
  });
});
