import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatDuration, formatPeriod } from './period.ts';

describe('employment period', () => {
  it('formats a period for reading', () => {
    // Given a period crossing a year
    // When it is formatted
    // Then both months are named
    assert.equal(formatPeriod({ startMonth: '2023-12', endMonth: '2026-01' }), 'Dec 2023 – Jan 2026');
  });

  it('counts both the first and last month in a duration', () => {
    const expectedDurations = {
      '2026-12': '7 mos',
      '2026-06': '1 mo',
      '2027-05': '1 yr',
      '2027-06': '1 yr 1 mo',
      '2028-07': '2 yrs 2 mos',
    };
    for (const [endMonth, expectedDuration] of Object.entries(expectedDurations)) {
      // Given a period starting in June 2026
      // When its duration is formatted
      const duration = formatDuration({ startMonth: '2026-06', endMonth });

      // Then partial and full years read naturally
      assert.equal(duration, expectedDuration);
    }
  });
});
