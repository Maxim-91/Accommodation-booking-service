import {
  Link,
  useParams
} from "react-router-dom";

import { useAuth } from "./AuthContext";
import { useBookings } from "./BookingContext";

import {
  useAccommodations
} from "./AccommodationContext";

import {
  calculateNights
} from "./booking";

import { money } from "./data";

export function BookingConfirmation() {
  const { bookingId } = useParams();

  const { user } = useAuth();

  const {
    getBooking,
    loading,
    error,
    reload
  } = useBookings();

  const { accommodations } =
    useAccommodations();

  const booking =
    getBooking(bookingId || "");

  if (loading) {
    return (
      <p role="status">
        Loading booking information...
      </p>
    );
  }

  if (error) {
    return (
      <section className="panel">
        <h1>Unable to load booking</h1>

        <p role="alert">{error}</p>

        <button
          type="button"
          onClick={() => void reload()}
        >
          Try again
        </button>
      </section>
    );
  }

  if (!booking) {
    return (
      <section className="panel empty-state">
        <h1>Booking not found</h1>

        <Link
          className="button"
          to="/my-bookings"
        >
          My bookings
        </Link>
      </section>
    );
  }

  const accommodation =
    accommodations.find(
      item =>
        item.id === booking.accommodationId
    );

  const nights = calculateNights(
    booking.checkIn,
    booking.checkOut
  );

  const heading =
    booking.status === "cancelled"
      ? "Booking cancelled"
      : booking.status === "confirmed"
        ? "Booking confirmed"
        : "Booking request received";


  return (
    <section className="confirmation-page">
      <div className="panel confirmation-header">
        <div
          className={
            "confirmation-icon" +
            (booking.status === "cancelled"
              ? " confirmation-icon-cancelled"
              : booking.status === "pending"
                ? " confirmation-icon-pending"
                : "")
          }
          aria-hidden="true"
        >
          {booking.status === "cancelled"
            ? "×"
            : booking.status === "pending"
              ? "…"
              : "✓"}
        </div>

        <h1>{heading}</h1>

        <p role="status">
          Booking status: {booking.status}
        </p>

        <div className="booking-reference">
          <span>Booking reference</span>
          <strong>#{booking.id}</strong>
        </div>

        <p>
          Your reservation is stored in the booking system.
        </p>
      </div>

      <div className="confirmation-grid">
        <article className="panel confirmation-card">
          <h2>Accommodation</h2>

          {accommodation?.images[0] ? (
            <img
              className="confirmation-image"
              src={accommodation.images[0]}
              alt={accommodation.title}
            />
          ) : (
            <div className="photo-fallback confirmation-image">
              Image unavailable
            </div>
          )}

          <h3>
            {accommodation?.title ||
              `Accommodation #${booking.accommodationId}`}
          </h3>

          {accommodation && (
            <p>{accommodation.location}</p>
          )}

          <hr />

          <h2>Reservation details</h2>

          <dl className="booking-summary-list">
            <div>
              <dt>Check-in</dt>
              <dd>{booking.checkIn}</dd>
            </div>

            <div>
              <dt>Check-out</dt>
              <dd>{booking.checkOut}</dd>
            </div>

            <div>
              <dt>Nights</dt>
              <dd>{nights}</dd>
            </div>

            <div>
              <dt>Guests</dt>
              <dd>{booking.guests}</dd>
            </div>
          </dl>
        </article>

        <article className="panel confirmation-card">
          <h2>Guest information</h2>

          <dl className="booking-summary-list">
            <div>
              <dt>Guest name</dt>
              <dd>{user?.full_name}</dd>
            </div>

            <div>
              <dt>Email</dt>
              <dd>{user?.email}</dd>
            </div>
          </dl>

          <hr />

          <h2>Payment information</h2>

          <p>No real payment is required.</p>

          {accommodation && (
            <div className="booking-total">
              <span>Estimated total</span>

              <strong>
                {money(
                  nights * accommodation.price_per_night
                )}
              </strong>
            </div>
          )}
        </article>
      </div>

      <div className="confirmation-actions">
        <Link
          className="button"
          to="/my-bookings"
        >
          View my bookings
        </Link>

        <Link
          className="button button-secondary"
          to="/"
        >
          Back to home
        </Link>
      </div>
    </section>
  );
}
