'use client';

import React from 'react';
import { BUSINESS } from '@/lib/businessRules';
import { useChat } from './ChatProvider';

function Contact() {
  const { openChat, openBooking } = useChat();

  return (
    <section id="contact" className="contact-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Visit Us</h2>
          <p className="section-subtitle">
            Book your appointment today and experience luxury nail care
          </p>
        </div>

        <div className="contact-content">
          <div className="contact-info">
            <div className="contact-card">
              <div className="contact-icon">📍</div>
              <h3>Location</h3>
              <p>B-292, Garden City</p>
              <p>Ankleshwar – 393001</p>
              <p>Gujarat, India</p>
            </div>

            <div className="contact-card">
              <div className="contact-icon">📞</div>
              <h3>Phone</h3>
              <p><a href={`tel:+${BUSINESS.phoneIntl}`}>{BUSINESS.phone}</a></p>
              <p>Call for inquiries</p>
            </div>

            <div className="contact-card">
              <div className="contact-icon">🕐</div>
              <h3>Hours</h3>
              <p><strong>Open All 7 Days</strong></p>
              <p>11:00 AM - 6:00 PM</p>
              <p>Monday - Sunday</p>
            </div>

            <div className="contact-card">
              <div className="contact-icon">💬</div>
              <h3>Book Online</h3>
              <p>Live slots, 24/7 — done in 30 seconds</p>
              <button className="contact-book-btn" onClick={() => openBooking()}>
                Book Now
              </button>
              <button className="contact-book-btn" onClick={openChat} style={{ marginTop: 8 }}>
                Chat with Us
              </button>
            </div>
          </div>

          <div className="map-container">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3720.8286419779897!2d73.04735137496908!3d21.598003580125658!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be0237ec798dc17%3A0xbe20ebcb0a43670a!2sThe%20Nail%20Hubs!5e0!3m2!1sen!2sin!4v1736709000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0, borderRadius: '15px', minHeight: '320px' }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Map to The Nail Hubs, Garden City, Ankleshwar"
            />
            <a className="map-directions" href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer">
              Get directions
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Contact;
