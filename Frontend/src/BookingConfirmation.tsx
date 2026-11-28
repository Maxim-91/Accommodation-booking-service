import { useState } from "react";

import {
  Link,
  useParams
} from "react-router-dom";

import {
  money
} from "./data";

import {
  useBookings
} from "./BookingContext";


// --------------------------------------------------
// Format booking date
// --------------------------------------------------

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(
    "en-GB",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    }
  ).format(
    new Date(value + "T00:00:00Z")
  );
}


// --------------------------------------------------
// Booking confirmation page
// --------------------------------------------------

export function BookingConfirmation() {
  const { bookingId } = useParams();

  const { getBooking } = useBookings();

  const booking = getBooking(
    bookingId || ""
  );

  const [imageFailed, setImageFailed] =
    useState(false);


  // Missing booking.

  if (!booking) {
    return (
      <section className="panel empty-state">

        <h1>Booking not found</h1>

        <p>
          This booking is not available in the
          current application session.
        </p>

        <p>
          Booking information is stored temporarily
          and is cleared when the page is refreshed.
        </p>

        <Link
          className="button"
          to="/accommodations"
        >
          Browse stays
        </Link>

        <Link
          className="back-home-link"
          to="/"
        >
          Back to home
        </Link>

      </section>
    );
  }


  // Confirmation page.

  return (
    <div className="confirmation-page">

      <div
        className="booking-steps"
        aria-label="Booking progress"
      >
        <span>1. Choose accommodation</span>

        <span>2. Your details</span>

        <span aria-current="step">
          3. Confirmation
        </span>
      </div>

      <section className="panel confirmation-header">

        <div
          className="confirmation-icon"
          aria-hidden="true"
        >
          ✓
        </div>

        <h1>
          {booking.status === "confirmed"
            ? "Booking confirmed!"
            : "Booking cancelled"
          }
        </h1>

        <p>
          {booking.status === "confirmed"
            ? "Your demonstration reservation has been successfully created."
            : "This reservation has been cancelled."
          }
        </p>

        <div className="booking-reference">

          <span>Booking reference</span>

          <strong>
            {booking.id.toUpperCase()}
          </strong>

        </div>

        <p className="muted">
          This is a student project.
          No real reservation has been made.
        </p>

      </section>


      <div className="confirmation-grid">

        {/* Accommodation and stay details */}

        <section className="panel confirmation-card">

          <h2>Property & stay details</h2>

          {!imageFailed &&
            booking.accommodationImage ? (
              <img
                className="confirmation-image"
                src={booking.accommodationImage}
                alt={booking.accommodationTitle}
                onError={() =>
                  setImageFailed(true)
                }
              />
            ) : (
              <div className="photo-fallback">
                Image unavailable
              </div>
            )
          }

          <h3>
            {booking.accommodationTitle}
          </h3>

          <p className="muted">
            {booking.accommodationLocation}
          </p>

          <dl className="booking-summary-list">

            <div>
              <dt>Check-in</dt>
              <dd>
                {formatDate(booking.checkIn)}
              </dd>
            </div>

            <div>
              <dt>Check-out</dt>
              <dd>
                {formatDate(booking.checkOut)}
              </dd>
            </div>

            <div>
              <dt>Guests</dt>
              <dd>{booking.guests}</dd>
            </div>

            <div>
              <dt>Nights</dt>
              <dd>{booking.nights}</dd>
            </div>

          </dl>

          <Link
            className="button button-secondary"
            to={`/accommodations/${booking.accommodationId}`}
          >
            View accommodation
          </Link>

        </section>


        {/* Reservation details */}

        <section className="panel confirmation-card">

          <h2>
            Payment & reservation details
          </h2>

          <dl className="booking-summary-list">

            <div>
              <dt>Price per night</dt>
              <dd>
                {money(booking.pricePerNight)}
              </dd>
            </div>

            <div>
              <dt>Number of nights</dt>
              <dd>{booking.nights}</dd>
            </div>

            <div>
              <dt>Additional fees</dt>
              <dd>{money(0)}</dd>
            </div>

          </dl>

          <div className="booking-total">

            <span>Total price</span>

            <strong>
              {money(booking.totalPrice)}
            </strong>

          </div>

          <p
            className={
              booking.status === "confirmed"
                ? "availability-success"
                : "availability-error"
            }
          >
            Status: {booking.status}
          </p>

          <hr />

          <h2>Guest information</h2>

          <dl className="booking-summary-list">

            <div>
              <dt>Guest name</dt>
              <dd>
                {booking.firstName}
                {" "}
                {booking.lastName}
              </dd>
            </div>

            <div>
              <dt>Email</dt>
              <dd>{booking.email}</dd>
            </div>

          </dl>

          {booking.specialRequests && (
            <div className="special-requests-summary">

              <h3>Special requests</h3>

              <p>{booking.specialRequests}</p>

            </div>
          )}

          <div className="booking-notice">
            No payment has been processed.
            No real confirmation email will be sent.
          </div>

        </section>

      </div>


      {/* Navigation */}

      <div className="confirmation-actions">

        <Link
          className="button"
          to="/accommodations"
        >
          Browse more stays
        </Link>

        <Link
          className="button button-secondary"
          to="/"
        >
          Back to home
        </Link>

      </div>

    </div>
  );
}
