import { describe, it, expect } from 'vitest';
import { formatPhone, normalizePhone, isValidIndianPhone } from './format-phone';

describe('formatPhone', () => {
  it('formats 10-digit number', () => {
    expect(formatPhone('9848012345')).toBe('+91 98480 12345');
  });

  it('formats 12-digit with 91 prefix', () => {
    expect(formatPhone('919848012345')).toBe('+91 98480 12345');
  });

  it('formats number with +91 prefix', () => {
    expect(formatPhone('+919848012345')).toBe('+91 98480 12345');
  });

  it('returns as-is for unknown formats', () => {
    expect(formatPhone('12345')).toBe('12345');
  });
});

describe('normalizePhone', () => {
  it('normalizes 10-digit to +91 prefix', () => {
    expect(normalizePhone('9848012345')).toBe('+919848012345');
  });

  it('normalizes 12-digit 91 prefix', () => {
    expect(normalizePhone('919848012345')).toBe('+919848012345');
  });

  it('returns as-is for already normalized', () => {
    expect(normalizePhone('+919848012345')).toBe('+919848012345');
  });
});

describe('isValidIndianPhone', () => {
  it('validates 10-digit starting with 6-9', () => {
    expect(isValidIndianPhone('9848012345')).toBe(true);
    expect(isValidIndianPhone('6848012345')).toBe(true);
    expect(isValidIndianPhone('7848012345')).toBe(true);
    expect(isValidIndianPhone('8848012345')).toBe(true);
  });

  it('rejects 10-digit starting with 0-5', () => {
    expect(isValidIndianPhone('5848012345')).toBe(false);
    expect(isValidIndianPhone('1234567890')).toBe(false);
  });

  it('validates 12-digit with 91 prefix', () => {
    expect(isValidIndianPhone('919848012345')).toBe(true);
  });

  it('rejects too short', () => {
    expect(isValidIndianPhone('98480')).toBe(false);
  });

  it('rejects empty', () => {
    expect(isValidIndianPhone('')).toBe(false);
  });
});
