import React from 'react';
import { BUSINESS } from '@/lib/businessRules';
import GoogleReviews from './GoogleReviews';

function Reviews() {
  return (
    <section id="reviews" className="reviews-section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">What Our Clients Say</h2>
          <p className="section-subtitle">
            Real reviews from our valued customers
          </p>
        </div>

        <div className="reviews-content">
          <div className="google-reviews-container">
            <GoogleReviews />

            <div className="review-cta">
              <h3>Love Our Service?</h3>
              <p>Share your experience with us on Google!</p>
              <a
                href={BUSINESS.reviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="review-btn"
              >
                ⭐ Leave a Review
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Reviews;
