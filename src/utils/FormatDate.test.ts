import { describe, expect, it } from 'vitest';
import { FormatDate } from './FormatDate';

describe('FormatDate', () => {
  it('formats an ISO date string as YYYY-MM-DD HH:mm:ss', () => {
    const result = FormatDate('2026-03-05T09:07:03');
    expect(result).toBe('2026-03-05 09:07:03');
  });

  it('pads single-digit month, day, hour, minute and second with a leading zero', () => {
    const result = FormatDate('2026-01-02T03:04:05');
    expect(result).toBe('2026-01-02 03:04:05');
  });
});
