import { describe, it, expect } from 'vitest';
import { formatINR, formatINRDecimal, toPaise, formatCompactINR } from './format-currency';

describe('formatINR', () => {
  it('formats zero paise', () => {
    expect(formatINR(0)).toBe('₹0');
  });

  it('formats 1 lakh rupees (in paise)', () => {
    expect(formatINR(10_000_000)).toMatch(/₹1,00,000/);
  });

  it('formats BigInt input', () => {
    expect(formatINR(BigInt(10_000_000))).toMatch(/₹1,00,000/);
  });

  it('drops decimal places', () => {
    expect(formatINR(1000)).toMatch(/₹10/);
    expect(formatINR(1000)).not.toContain('.');
  });

  it('handles negative values', () => {
    const result = formatINR(-500_00);
    expect(result).toContain('₹');
    expect(result).toContain('500');
  });
});

describe('formatINRDecimal', () => {
  it('includes two decimal places', () => {
    expect(formatINRDecimal(10_050)).toMatch(/₹100\.50/);
  });

  it('formats zero', () => {
    expect(formatINRDecimal(0)).toBe('₹0.00');
  });
});

describe('toPaise', () => {
  it('converts whole rupees to paise', () => {
    expect(toPaise(100)).toBe(BigInt(10_000));
  });

  it('converts fractional rupees', () => {
    expect(toPaise(99.99)).toBe(BigInt(9999));
  });

  it('handles zero', () => {
    expect(toPaise(0)).toBe(BigInt(0));
  });

  it('rounds correctly', () => {
    // 1.005 * 100 = 100.49999... due to IEEE 754, so Math.round gives 100
    expect(toPaise(1.005)).toBe(BigInt(100));
  });
});

describe('formatCompactINR', () => {
  it('returns Cr suffix for crores', () => {
    const result = formatCompactINR(100_000_000_00);
    expect(result).toContain('Cr');
    expect(result).toContain('₹');
  });

  it('returns L suffix for lakhs', () => {
    const result = formatCompactINR(1_00_000_00);
    expect(result).toContain('L');
  });

  it('returns K suffix for thousands', () => {
    const result = formatCompactINR(50_000_00);
    expect(result).toContain('K');
  });

  it('returns plain format for small amounts', () => {
    const result = formatCompactINR(500_00);
    expect(result).toBe('₹500');
  });

  it('handles zero', () => {
    expect(formatCompactINR(0)).toBe('₹0');
  });
});
