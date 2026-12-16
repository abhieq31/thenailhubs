'use client';

import React, { useState, useEffect, useRef } from 'react';

// One short line on the first view of a session. Tap, Escape, or the
// button skips it. Reduced-motion and return visits in the same tab
// go straight to the salon.
const QUOTES = [
  'Great nails don’t happen by chance — they happen by appointment.',
  'Confidence begins at your fingertips.',
  'Self-care isn’t selfish — it’s scheduled.',
  'Life is too short for boring nails.',
  'Elegance is an attitude. Wear it on every fingertip.',
  'Your hands tell your story — make it a beautiful one.',
  'One tap. One look. Endless compliments.',
  'You deserve a little luxury today — your slot is waiting.',
  'Try your dream nails on, then make them real.',
  'Polished nails, powerful you.',
  'Today’s agenda: sparkle, shine, repeat.',
  'Beauty begins the moment you decide to book yourself in.',
  'Treat yourself like the masterpiece you are.',
  'Your dream look is one tap away — try it on, then book it.',
];

const STORAGE_KEY = 'tnh-quote-seen';

function QuoteSplash() {
  const [quote, setQuote] = useState(null);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const skipRef = useRef(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      seen = false;
    }
    if (reduce || seen) {
      setGone(true);
      return undefined;
    }
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
      /* private mode — still show it once this load */
    }
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
    const leaveTimer = setTimeout(() => setLeaving(true), 1800);
    const goneTimer = setTimeout(() => setGone(true), 2300);
    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(goneTimer);
    };
  }, []);

  useEffect(() => {
    if (!quote || gone) return undefined;
    const app = document.querySelector('.App');
    if (app) app.inert = true;
    skipRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setLeaving(true);
        setGone(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      if (app) app.inert = false;
      window.removeEventListener('keydown', onKey);
    };
  }, [quote, gone]);

  if (!quote || gone) return null;

  const dismiss = () => {
    setLeaving(true);
    setTimeout(() => setGone(true), 280);
  };

  return (
    <div className={`quote-splash ${leaving ? 'leaving' : ''}`}>
      <div
        className="quote-splash-inner"
        role="dialog"
        aria-modal="true"
        aria-label="Welcome"
      >
        <span className="quote-splash-mark" aria-hidden="true">💅</span>
        <p className="quote-splash-text">&ldquo;{quote}&rdquo;</p>
        <span className="quote-splash-brand">The Nail Hubs · A Touch Of Elegance</span>
        <button type="button" className="quote-splash-skip" ref={skipRef} onClick={dismiss}>
          Continue
        </button>
      </div>
    </div>
  );
}

export default QuoteSplash;
