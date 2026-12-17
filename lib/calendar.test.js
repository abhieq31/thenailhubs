import { describe, it, expect } from 'vitest';
import { calendarStamp, googleCalendarUrl, buildCalendarIcs } from './calendar';

describe('calendarStamp', () => {
  it('pads HH:MM out to HHMMSS so calendar apps can parse it', () => {
    expect(calendarStamp('2026-06-20', '11:00')).toBe('20260620T110000');
    expect(calendarStamp('2026-06-20', '11:00:00')).toBe('20260620T110000');
    expect(calendarStamp('2026-06-20', '9:05')).toBe('20260620T090500');
  });

  it('rejects dates and times that are not a real clock reading', () => {
    expect(calendarStamp('20-06-2026', '11:00')).toBeNull();
    expect(calendarStamp('2026-06-20', '11')).toBeNull();
    expect(calendarStamp('2026-06-20', '25:00')).toBeNull();
    expect(calendarStamp('2026-06-20', '')).toBeNull();
  });
});

describe('googleCalendarUrl', () => {
  it('emits a full datetime range in the salon timezone', () => {
    const url = googleCalendarUrl({
      service: 'Nail Repair',
      date: '2026-06-20',
      time: '11:00:00',
      endTime: '11:30',
    });
    const params = new URL(url).searchParams;
    expect(params.get('dates')).toBe('20260620T110000/20260620T113000');
    expect(params.get('ctz')).toBe('Asia/Kolkata');
    expect(params.get('text')).toContain('Nail Repair');
  });

  it('returns null instead of a broken link when the time is unusable', () => {
    expect(googleCalendarUrl({ service: 'Nail Repair', date: '2026-06-20', time: 'nope', endTime: '11:30' })).toBeNull();
  });
});

describe('buildCalendarIcs', () => {
  it('includes a Kolkata zone so the visit is not filed in the phone timezone', () => {
    const ics = buildCalendarIcs({
      confirmationId: 'NHABC123',
      service: 'Nail Repair',
      date: '2026-06-20',
      time: '11:00:00',
      endTime: '11:30:00',
    });
    expect(ics).toContain('BEGIN:VTIMEZONE');
    expect(ics).toContain('TZID:Asia/Kolkata');
    expect(ics).toContain('TZOFFSETTO:+0530');
    expect(ics).toContain('DTSTART;TZID=Asia/Kolkata:20260620T110000');
    expect(ics).toContain('DTEND;TZID=Asia/Kolkata:20260620T113000');
    expect(ics).toContain('UID:NHABC123@thenailhubs.vercel.app');
  });

  it('escapes commas in the address', () => {
    const ics = buildCalendarIcs({
      confirmationId: 'NHABC123',
      service: 'Nail Repair',
      date: '2026-06-20',
      time: '11:00',
      endTime: '11:30',
      address: 'B-292, Garden City',
    });
    expect(ics).toContain('LOCATION:B-292\\, Garden City');
  });
});
