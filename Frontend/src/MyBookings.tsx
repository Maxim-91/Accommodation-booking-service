import {
  useRef,
  useState
} from "react";

import { Link } from "react-router-dom";

import {
  useBookings
} from "./BookingContext";

import {
  useAccommodations
} from "./AccommodationContext";

import type {
  ServerBookingStatus
} from "./serverBooking";

import {
  calculateNights
} from "./booking";

import { money } from "./data";

type BookingFilter =
  | "all"
  | ServerBookingStatus;

export function MyBookings() {
  const {
    bookings,
    loading,
    error,
    reload,
    cancelBooking
  } = useBookings();

  const { accommodations } =
    useAccommodations();

  const [filter, setFilter] =
    useState<BookingFilter>("all");

  const [cancelling, setCancelling] =
    useState<string | null>(null);

  const [actionError, setActionError] =
    useState("");

  const [message, setMessage] =
    useState("");

  const busyRef = useRef(false);

  async function handleCancel(
    id: string
  ) {
    if (busyRef.current) {
      return;
    }

    if (
      !window.confirm(
        "Are you sure you want to cancel this booking?"
      )
    ) {
      return;
    }

    busyRef.current = true;

    setCancelling(id);
    setActionError("");
    setMessage("");

    try {
      const result =
        await cancelBooking(id);

      if (!result.success) {
        setActionError(result.error);
        return;
      }

      setMessage(
        `Booking #${id} has been cancelled.`
      );
    } finally {
      busyRef.current = false;
      setCancelling(null);
    }
  }

  if (loading) {
    return (
      <p role="status">
        Loading your bookings...
      </p>
    );
  }

  if (error) {
    return (
      <section className="panel">
        <h1>My bookings</h1>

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

  const filters: BookingFilter[] = [
    "all",
    "pending",
    "confirmed",
    "cancelled"
  ];

  const visibleBookings =
    filter === "all"
      ? bookings
      : bookings.filter(
          booking =>
            booking.status === filter
        );


  return (
    <section className="my-bookings-page">
      <div className="my-bookings-header">
        <div>
          <h1>My bookings</h1>

          <p>View and manage your reservations.</p>
        </div>

        <Link
          className="button"
          to="/accommodations"
        >
          Find stays
        </Link>
      </div>

      <div
        className="my-bookings-stats"
        aria-label="Booking statistics"
      >
        <div className="panel booking-stat">
          <span>Total</span>
          <strong>{bookings.length}</strong>
        </div>

        {filters
          .filter(item => item !== "all")
          .map(status => (
            <div
              className="panel booking-stat"
              key={status}
            >
              <span>
                {status.charAt(0).toUpperCase() +
                  status.slice(1)}
              </span>

              <strong className={`stat-${status}`}>
                {
                  bookings.filter(
                    item => item.status === status
                  ).length
                }
              </strong>
            </div>
          ))}
      </div>

      <div
        className="my-bookings-filters"
        aria-label="Filter bookings"
      >
        {filters.map(item => (
          <button
            key={item}
            type="button"
            className={
              "booking-filter-button" +
              (filter === item
                ? " booking-filter-active"
                : "")
            }
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
          >
            {item.charAt(0).toUpperCase() +
              item.slice(1)}
          </button>
        ))}
      </div>

      {message && (
        <p
          className="booking-feedback-success"
          role="status"
        >
          {message}
        </p>
      )}

      {actionError && (
        <p
          className="booking-feedback-error"
          role="alert"
        >
          {actionError}
        </p>
      )}

      {visibleBookings.length === 0 ? (
        <div className="panel my-bookings-empty">
          <h2>No bookings found</h2>

          <p>
            There are no reservations
            matching the selected filter.
          </p>

          <Link
            className="button"
            to="/accommodations"
          >
            Browse accommodations
          </Link>
        </div>
      ) : (
        <div className="my-bookings-list">
          {visibleBookings.map(booking => {
            const accommodation =
              accommodations.find(
                item =>
                  item.id === booking.accommodationId
              );

            const nights = calculateNights(
              booking.checkIn,
              booking.checkOut
            );

            return (
              <article
                key={booking.id}
                className={
                  "my-booking-card" +
                  (booking.status === "cancelled"
                    ? " my-booking-card-cancelled"
                    : "")
                }
              >
                <div className="my-booking-photo">
                  {accommodation?.images[0] ? (
                    <img
                      src={accommodation.images[0]}
                      alt={accommodation.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="photo-fallback">
                      Image unavailable
                    </div>
                  )}
                </div>

                <div className="my-booking-content">
                  <div className="my-booking-heading">
                    <h2>
                      {accommodation?.title ||
                        `Accommodation #${booking.accommodationId}`}
                    </h2>

                    <span
                      className={
                        `booking-status booking-status-${booking.status}`
                      }
                    >
                      Status: {booking.status}
                    </span>
                  </div>

                  {accommodation && (
                    <p className="my-booking-location">
                      {accommodation.location}
                    </p>
                  )}

                  <p className="my-booking-reference">
                    Booking #{booking.id}
                  </p>

                  <dl className="my-booking-details">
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

                  {accommodation && (
                    <div className="my-booking-price">
                      <span>Estimated total</span>

                      <strong>
                        {money(
                          nights *
                          accommodation.price_per_night
                        )}
                      </strong>
                    </div>
                  )}

                  <div className="my-booking-actions">
                    <Link
                      className="button"
                      to={`/booking-confirmation/${booking.id}`}
                    >
                      View booking
                    </Link>

                    {booking.status !== "cancelled" && (
                      <button
                        type="button"
                        className="button button-danger"
                        disabled={cancelling !== null}
                        onClick={() =>
                          void handleCancel(booking.id)
                        }
                      >
                        {cancelling === booking.id
                          ? "Cancelling..."
                          : "Cancel booking"}
                      </button>
                    )}

                    {booking.status === "cancelled" &&
                      accommodation && (
                        <Link
                          className="button button-secondary"
                          to={`/accommodations/${accommodation.id}`}
                        >
                          Book again
                        </Link>
                      )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
