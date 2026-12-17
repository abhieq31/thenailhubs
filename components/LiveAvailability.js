'use client';

import React, { useState, useEffect } from 'react';
import { HOURS, SERVICES } from '@/lib/businessRules';
import { nowInSalonTime, timeToMinutes, formatTime12h } from '@/lib/time';
import { slotAbsenceReason } from '@/lib/availability';
import { api } from '@/lib/clientApi';
import { useChat } from './ChatProvider';

// Shortest service is the honest probe for "is there any room left today".
const PROBE_SERVICE = Object.entries(SERVICES).reduce((best, entry) =>
  entry[1].duration < best[1].duration ? entry : best
)[0];

// Honest, real-time urgency: open/closed right now (salon time) and the
// next genuinely free slot today, straight from the availability engine.
function LiveAvailability() {
  const { openBooking } = useChat();
  const [info, setInfo] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const { date, minutes } = nowInSalonTime();
    const opening = timeToMinutes(HOURS.openingTime);
    const closing = timeToMinutes(HOURS.closingTime);
    const isOpen = minutes >= opening && minutes < closing;
    const afterClose = minutes >= closing;

    (async () => {
      let nextSlot = null;
      let checked = false;
      try {
        const { slots } = await api.getAvailability(PROBE_SERVICE, date, 1);
        checked = true;
        if (slots && slots.length > 0) nextSlot = slots[0].formatted_time;
      } catch {
        /* booking system not configured — show open/closed only */
      }
      if (!cancelled) {
        setInfo({
          isOpen,
          afterClose,
          nextSlot,
          checked,
          reason: checked && !nextSlot ? slotAbsenceReason(PROBE_SERVICE, date) : null,
        });
      }
    })();

    return () => { cancelled = true; };
  }, []);

  if (!info) return null;

  const opens = formatTime12h(timeToMinutes(HOURS.openingTime));
  const statusText = info.isOpen
    ? `Open now · closes ${formatTime12h(timeToMinutes(HOURS.closingTime))}`
    : info.afterClose
      ? `Closed for today · opens ${opens} tomorrow`
      : `Closed now · opens ${opens}`;

  let slotText = null;
  if (info.checked) {
    if (info.nextSlot) slotText = `Next free slot today: ${info.nextSlot}`;
    else if (info.reason === 'too-late') slotText = 'Too late to start another appointment today';
    else slotText = 'Today is fully booked — reserve tomorrow';
  }

  return (
    <button className="live-availability" onClick={() => openBooking()}>
      <span className={`live-dot ${info.isOpen ? 'open' : 'closed'}`} />
      <span className="live-status-text">{statusText}</span>
      {slotText && (
        <>
          <span className="live-divider">·</span>
          <span className="live-slot-text">{slotText}</span>
        </>
      )}
      <span className="live-cta">Book →</span>
    </button>
  );
}

export default LiveAvailability;
