import { useState } from "react";
import { Link } from "react-router-dom";
import { useBookings } from "./BookingContext";
import { money } from "./data";
import type { Booking, BookingStatus } from "./booking";

// --------------------------------------------------
// Booking filter type
// --------------------------------------------------

type BookingFilter = "all" | BookingStatus;

// --------------------------------------------------
// Format booking date
// --------------------------------------------------

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value + "T00:00:00Z"));
}

// --------------------------------------------------
// Booking image
// --------------------------------------------------

function BookingImage({ booking }: { booking: Booking }) {
  const [failed, setFailed] = useState(false);

  if (failed || !booking.accommodationImage) {
    return <div className="photo-fallback">Image unavailable</div>;
  }

  return (
    <img
      src={booking.accommodationImage}
      alt={booking.accommodationTitle}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

// --------------------------------------------------
// Individual booking card
// --------------------------------------------------

function BookingCard({
  booking,
  onCancel,
}: {
  booking: Booking;
  onCancel: (id: string) => void;
}) {
  const isCancelled = booking.status === "cancelled";
  const statusLabel = isCancelled ? "Cancelled" : "Confirmed";

  return (
    <article
      className={`my-booking-card ${
        isCancelled ? "my-booking-card-cancelled" : ""
      }`}
      aria-labelledby={`booking-${booking.id}`}
    >
      {/* Accommodation image */}
      <div className="my-booking-photo">
        <BookingImage booking={booking} />
      </div>

      {/* Main booking information */}
      <div className="my-booking-content">
        <div className="my-booking-heading">
          <h2 id={`booking-${booking.id}`}>{booking.accommodationTitle}</h2>

          <span
            className={`booking-status booking-status-${booking.status}`}
          >
            {statusLabel}
          </span>
        </div>

        <p className="my-booking-location">{booking.accommodationLocation}</p>

        <p className="my-booking-reference">
          Booking reference: <strong>{booking.id.toUpperCase()}</strong>
        </p>

        {/* Reservation information */}
        <dl className="my-booking-details">
          <div>
            <dt>Check-in</dt>
            <dd>{formatDate(booking.checkIn)}</dd>
          </div>

          <div>
            <dt>Check-out</dt>
            <dd>{formatDate(booking.checkOut)}</dd>
          </div>

          <div>
            <dt>Guests</dt>
            <dd>
              {booking.guests} {booking.guests === 1 ? "guest" : "guests"}
            </dd>
          </div>

          <div>
            <dt>Duration</dt>
            <dd>
              {booking.nights} {booking.nights === 1 ? "night" : "nights"}
            </dd>
          </div>
        </dl>

        {/* Booking price */}
        <div className="my-booking-price">
          <span>
            {isCancelled ? "Original booking total" : "Total price"}
          </span>

          <strong>{money(booking.totalPrice)}</strong>
        </div>

        {isCancelled && (
          <p className="cancelled-booking-note">
            This reservation has been cancelled. No payment was processed.
          </p>
        )}

        {/* Booking actions */}
        <div className="my-booking-actions">
          <Link
            className="button button-secondary"
            to={`/booking-confirmation/${booking.id}`}
            aria-label={`View booking for ${booking.accommodationTitle}`}
          >
            View booking
          </Link>

          {!isCancelled ? (
            <button
              type="button"
              className="button button-danger"
              onClick={() => onCancel(booking.id)}
              aria-label={`Cancel booking for ${booking.accommodationTitle}`}
            >
              Cancel booking
            </button>
          ) : (
            <Link
              className="button"
              to={`/accommodations/${booking.accommodationId}`}
            >
              Book again
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}

// --------------------------------------------------
// My Bookings page
// --------------------------------------------------

export function MyBookings() {
  const { bookings, cancelBooking } = useBookings();
  const [filter, setFilter] = useState<BookingFilter>("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const confirmedCount = bookings.filter(
    (booking) => booking.status === "confirmed"
  ).length;

  const cancelledCount = bookings.filter(
    (booking) => booking.status === "cancelled"
  ).length;

  // Filter and sort bookings.
  const visibleBookings = bookings
    .filter((booking) => filter === "all" || booking.status === filter)
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt));

  // Available filter options.
  const filterOptions: {
    value: BookingFilter;
    label: string;
    count: number;
  }[] = [
    {
      value: "all",
      label: "All bookings",
      count: bookings.length,
    },
    {
      value: "confirmed",
      label: "Confirmed",
      count: confirmedCount,
    },
    {
      value: "cancelled",
      label: "Cancelled",
      count: cancelledCount,
    },
  ];

  // Handle cancellation.
  function handleCancellation(bookingId: string) {
    setMessage("");
    setError("");

    const booking = bookings.find((item) => item.id === bookingId);

    if (!booking) {
      setError("Booking not found.");
      return;
    }

    const accepted = window.confirm(
      `Are you sure you want to cancel your booking for ${booking.accommodationTitle}?\n\n` +
        "The reservation will be cancelled and the selected dates will become available again."
    );

    if (!accepted) {
      return;
    }

    const result = cancelBooking(bookingId);

    if (!result.success) {
      setError(result.error);
      return;
    }

    setFilter("all");

    setMessage(
      `Your booking for ${result.booking.accommodationTitle} has been successfully cancelled.`
    );

    document.getElementById("my-bookings-title")?.focus();
  }

  // Page layout.
  return (
    <div className="my-bookings-page">
      {/* Page heading */}
      <div className="my-bookings-header">
        <div>
          <h1 id="my-bookings-title" tabIndex={-1}>
            My Bookings
          </h1>

          <p>View and manage your accommodation reservations.</p>
        </div>

        <Link className="button" to="/accommodations">
          Find more stays
        </Link>
      </div>

      {/* Booking statistics */}
      <section className="my-bookings-stats" aria-label="Booking statistics">
        <div className="panel booking-stat">
          <span>Total bookings</span>
          <strong>{bookings.length}</strong>
        </div>

        <div className="panel booking-stat">
          <span>Confirmed</span>
          <strong className="stat-confirmed">{confirmedCount}</strong>
        </div>

        <div className="panel booking-stat">
          <span>Cancelled</span>
          <strong className="stat-cancelled">{cancelledCount}</strong>
        </div>
      </section>

      {/* Feedback messages */}
      <div role="status" aria-live="polite">
        {message && <p className="booking-feedback-success">{message}</p>}
      </div>

      {error && (
        <p className="booking-feedback-error" role="alert">
          {error}
        </p>
      )}

      {/* Booking filters */}
      <div
        className="my-bookings-filters"
        role="group"
        aria-label="Filter bookings by status"
      >
        {filterOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            className={`booking-filter-button ${
              filter === option.value ? "booking-filter-active" : ""
            }`}
            aria-pressed={filter === option.value}
            onClick={() => {
              setFilter(option.value);
              setMessage("");
              setError("");
            }}
          >
            {option.label} ({option.count})
          </button>
        ))}
      </div>

      {/* Booking list or empty state */}
      {visibleBookings.length > 0 ? (
        <section className="my-bookings-list" aria-label="Your reservations">
          {visibleBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={handleCancellation}
            />
          ))}
        </section>
      ) : (
        <section className="panel my-bookings-empty">
          <div className="my-bookings-empty-icon" aria-hidden="true">
            ▤
          </div>

          <h2>
            {bookings.length === 0
              ? "You have no bookings yet"
              : filter === "confirmed"
                ? "No confirmed bookings"
                : "No cancelled bookings"}
          </h2>

          <p>
            {bookings.length === 0
              ? "Find your next stay and make your first reservation."
              : "There are no reservations matching the selected status."}
          </p>

          {bookings.length === 0 ? (
            <Link className="button" to="/accommodations">
              Browse accommodations
            </Link>
          ) : (
            <button
              type="button"
              className="button button-secondary"
              onClick={() => setFilter("all")}
            >
              Show all bookings
            </button>
          )}
        </section>
      )}

      {/* Demonstration notice */}
      <p className="notice my-bookings-notice">
        This is a demonstration booking service. Reservations are stored
        temporarily in application memory and are cleared when the page is
        refreshed. No real payments or reservations are made.
      </p>
    </div>
  );
}
