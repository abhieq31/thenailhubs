import { describe, it, expect } from 'vitest';
import { normalizeIndianMobile } from './phone';

describe('normalizeIndianMobile', () => {
  it('keeps a plain 10-digit mobile', () => {
    expect(normalizeIndianMobile('9876543210')).toBe('9876543210');
    expect(normalizeIndianMobile('98765 43210')).toBe('9876543210');
  });

  it('strips a +91 country code', () => {
    expect(normalizeIndianMobile('+91 98765 43210')).toBe('9876543210');
    expect(normalizeIndianMobile('919876543210')).toBe('9876543210');
  });

  it('strips a single leading 0', () => {
    expect(normalizeIndianMobile('09876543210')).toBe('9876543210');
  });

  it('does not invent a number from too few or too many digits', () => {
    expect(normalizeIndianMobile('12345')).toBe('12345');
    expect(normalizeIndianMobile('91987654321099')).toBe('91987654321099');
    expect(normalizeIndianMobile('')).toBe('');
  });
});
