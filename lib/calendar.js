// Calendar links and .ics files for a confirmed appointment.
// Times are salon-local (Asia/Kolkata). Google's template and iCalendar
// both require YYYYMMDDTHHMMSS — a HHMM stamp is silently wrong.

import { BUSINESS } from './businessRules';

const pad = (n) => String(n).padStart(2, '0');

// 'YYYY-MM-DD' + 'H:MM' / 'HH:MM' / 'HH:MM:SS' -> 'YYYYMMDDTHHMMSS', or null.
export function calendarStamp(isoDate, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate || '')) return null;
  const parts = String(time || '').split(':');
  if (parts.length < 2 || parts.length > 3) return null;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n))) return null;
  const [h, m, s = 0] = nums;
  if (h < 0 || h > 23 || m < 0 || m > 59 || s < 0 || s > 59) return null;
  return `${isoDate.replace(/-/g, '')}T${pad(h)}${pad(m)}${pad(s)}`;
}

export function googleCalendarUrl({ service, date, time, endTime }) {
  const start = calendarStamp(date, time);
  const end = calendarStamp(date, endTime);
  if (!start || !end) return null;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${service} @ ${BUSINESS.name}`,
    dates: `${start}/${end}`,
    details: `Appointment at ${BUSINESS.name}. Questions? WhatsApp ${BUSINESS.phone}.`,
    location: BUSINESS.address,
    ctz: BUSINESS.timezone,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function icsEscape(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

// Asia/Kolkata has observed a fixed +05:30 offset for decades (no DST),
// so one STANDARD block is the whole zone definition. Without it, many
// calendar apps ignore TZID and file the visit in the phone's local zone.
const VTIMEZONE = [
  'BEGIN:VTIMEZONE',
  'TZID:Asia/Kolkata',
  'X-LIC-LOCATION:Asia/Kolkata',
  'BEGIN:STANDARD',
  'DTSTART:19700101T000000',
  'TZOFFSETFROM:+0530',
  'TZOFFSETTO:+0530',
  'TZNAME:IST',
  'END:STANDARD',
  'END:VTIMEZONE',
].join('\r\n');

export function buildCalendarIcs({ confirmationId, service, date, time, endTime, address, phone }) {
  const start = calendarStamp(date, time);
  const end = calendarStamp(date, endTime);
  if (!start || !end || !confirmationId) return null;
  const dtstamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//The Nail Hubs//Booking//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    VTIMEZONE,
    'BEGIN:VEVENT',
    `UID:${confirmationId}@thenailhubs.vercel.app`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;TZID=Asia/Kolkata:${start}`,
    `DTEND;TZID=Asia/Kolkata:${end}`,
    `SUMMARY:${icsEscape(`${service} — ${BUSINESS.name}`)}`,
    `LOCATION:${icsEscape(address || BUSINESS.address)}`,
    `DESCRIPTION:${icsEscape(`Confirmation ID: ${confirmationId}\nPhone: ${phone || BUSINESS.phone}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
