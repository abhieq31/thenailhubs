'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useChat } from './ChatProvider';

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { openBooking } = useChat();
  const closeMenu = () => setIsMobileMenuOpen(false);

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMobileMenuOpen]);

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link href="/" className="logo" onClick={closeMenu}>
          <img src="/logo.svg" alt="The Nail Hubs" className="logo-image" />
          <span className="salon-name">The Nail Hubs</span>
        </Link>

        <button
          className="mobile-menu-btn"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMobileMenuOpen}
          aria-controls="site-nav"
        >
          {isMobileMenuOpen ? '✕' : '☰'}
        </button>

        <ul id="site-nav" className={`nav-menu ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
          <li><Link href="/#home" onClick={closeMenu}>Home</Link></li>
          <li><Link href="/#services" onClick={closeMenu}>Services</Link></li>
          <li><Link href="/try-on" className="nav-tryon-link" onClick={closeMenu}>✨ AI Try-On</Link></li>
          <li><Link href="/#gallery" onClick={closeMenu}>Gallery</Link></li>
          <li><Link href="/#reviews" onClick={closeMenu}>Reviews</Link></li>
          <li><Link href="/#about" onClick={closeMenu}>About</Link></li>
          <li><Link href="/#contact" onClick={closeMenu}>Contact</Link></li>
          <li>
            <button className="nav-book-btn" onClick={() => { openBooking(); closeMenu(); }}>
              💅 Book Now
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navbar;
