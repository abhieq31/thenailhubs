import { describe, it, expect, vi, afterEach } from 'vitest';
import {
  isWorkingDay,
  getNextAvailableDates,
  computeSlots,
  validateSlot,
  generateConfirmationId,
  slotAbsenceReason,
  emptyDayMessage,
} from './availability';
import { HOURS } from './businessRules';
import { addDays, nowInSalonTime } from './time';

// Dates relative to salon "today" rather than the UTC clock. The engine
// uses Asia/Kolkata, so a UTC calendar date disagrees with the salon for
// several hours every evening and would flake CI.
function daysFromToday(n) {
  return addDays(nowInSalonTime().date, n);
}

function timeToMin(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

describe('isWorkingDay', () => {
  it('the salon is open every day of the week', () => {
    for (let n = 0; n < 7; n++) {
      expect(isWorkingDay(daysFromToday(n))).toBe(true);
    }
  });
});

describe('getNextAvailableDates', () => {
  it('returns the requested number of dates, starting today, with no gaps', () => {
    const dates = getNextAvailableDates(5);
    expect(dates).toHaveLength(5);
    expect(dates[0].date).toBe(daysFromToday(0));
    for (let i = 1; i < dates.length; i++) {
      const prev = new Date(`${dates[i - 1].date}T00:00:00Z`);
      const cur = new Date(`${dates[i].date}T00:00:00Z`);
      expect((cur - prev) / 86400000).toBe(1);
    }
  });

  it('never returns more than the advance-booking window', () => {
    const dates = getNextAvailableDates(1000);
    expect(dates.length).toBeLessThanOrEqual(HOURS.advanceBookingDays);
  });
});

describe('computeSlots', () => {
  // A few days out — safely inside the 30-day window and never "today",
  // so the same-day lead-time rule never kicks in.
  const SOON = daysFromToday(5);

  it('returns an empty array for an unknown service', () => {
    expect(computeSlots('Not A Real Service', SOON, [])).toEqual([]);
  });

  it('returns an empty array beyond the advance-booking window', () => {
    const tooFar = daysFromToday(HOURS.advanceBookingDays + 5);
    expect(computeSlots('Nail Repair', tooFar, [])).toEqual([]);
  });

  it('packs slots back-to-back with the buffer between them, never overrunning closing time', () => {
    const slots = computeSlots('Nail Repair', SOON, [], 50); // 30 min service, ask for more than fit
    expect(slots.length).toBeGreaterThan(0);
    expect(slots[0].time).toBe(`${HOURS.openingTime}:00`);

    for (let i = 1; i < slots.length; i++) {
      const prevEnd = timeToMin(slots[i - 1].end_time);
      const curStart = timeToMin(slots[i].time);
      expect(curStart - prevEnd).toBe(HOURS.bufferMinutes);
    }

    const last = slots[slots.length - 1];
    expect(timeToMin(last.end_time)).toBeLessThanOrEqual(timeToMin(`${HOURS.closingTime}:00`));
  });

  it('excludes slots that overlap an existing confirmed appointment', () => {
    const existing = [{ appointment_time: '11:00:00', end_time: '11:30:00' }];
    const slots = computeSlots('Nail Repair', SOON, existing, 20);
    expect(slots.find((s) => s.time === '11:00:00')).toBeUndefined();
  });

  it('respects the requested count', () => {
    const slots = computeSlots('Nail Repair', SOON, [], 2);
    expect(slots.length).toBeLessThanOrEqual(2);
  });
});

describe('validateSlot', () => {
  const SOON = daysFromToday(5);

  it('rejects an invalid service', () => {
    expect(validateSlot('Nope', SOON, '12:00', []).ok).toBe(false);
  });

  it('rejects a time before opening or after closing', () => {
    expect(validateSlot('Nail Repair', SOON, '07:00', []).ok).toBe(false);
    expect(validateSlot('Nail Repair', SOON, '17:50', []).ok).toBe(false); // would end after 18:00
  });

  it('accepts a clean in-hours slot with no conflicts', () => {
    const result = validateSlot('Nail Repair', SOON, '12:00', []);
    expect(result.ok).toBe(true);
    expect(result.endTime).toBe('12:30:00');
  });

  it('rejects a slot that overlaps an existing appointment', () => {
    const existing = [{ appointment_time: '12:00:00', end_time: '12:30:00' }];
    expect(validateSlot('Nail Repair', SOON, '12:15', existing).ok).toBe(false);
  });

  it('rejects a date already in the past', () => {
    expect(validateSlot('Nail Repair', daysFromToday(-1), '12:00', []).ok).toBe(false);
  });

  it('rejects a date beyond the advance-booking window', () => {
    const tooFar = daysFromToday(HOURS.advanceBookingDays + 5);
    expect(validateSlot('Nail Repair', tooFar, '12:00', []).ok).toBe(false);
  });
});

describe('slotAbsenceReason', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('calls a same-day evening with no legal start "too-late", not fully booked', () => {
    // 13:00 UTC = 18:30 IST, half an hour after closing.
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-15T13:00:00Z'));
    const today = nowInSalonTime().date;
    expect(slotAbsenceReason('Nail Repair', today)).toBe('too-late');
    expect(emptyDayMessage('Nail Repair', today)).toMatch(/Too late/);
  });

  it('calls a late afternoon with no remaining grid start "too-late", not fully booked', () => {
    // 11:29 UTC = 16:59 IST. Nail Repair's grid starts every 40 minutes from
    // 11:00, so the last start that finishes by 18:00 is 17:00 — before the
    // 30-minute lead time. A raw "earliest + duration" check would still fit.
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-15T11:29:00Z'));
    const today = nowInSalonTime().date;
    expect(computeSlots('Nail Repair', today, [])).toEqual([]);
    expect(slotAbsenceReason('Nail Repair', today)).toBe('too-late');
    expect(emptyDayMessage('Nail Repair', today)).toMatch(/Too late/);
  });

  it('still calls a future empty day fully booked', () => {
    expect(slotAbsenceReason('Nail Repair', daysFromToday(4))).toBe('full');
    expect(emptyDayMessage('Nail Repair', daysFromToday(4))).toMatch(/fully booked/);
  });
});

describe('computeSlots same-day lead time', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('does not offer a same-day slot that starts inside the lead time', () => {
    // 06:00 UTC = 11:30 IST. Lead time is 30 min, so nothing before 12:00.
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-15T06:00:00Z'));
    const today = nowInSalonTime().date;
    const slots = computeSlots('Nail Repair', today, [], 4);
    expect(slots.length).toBeGreaterThan(0);
    expect(timeToMin(slots[0].time)).toBeGreaterThanOrEqual(12 * 60);
  });
});

describe('generateConfirmationId', () => {
  it('matches the NH + 6 hex chars format the API and chat parse', () => {
    for (let i = 0; i < 20; i++) {
      expect(generateConfirmationId()).toMatch(/^NH[0-9A-F]{6}$/);
    }
  });
});
