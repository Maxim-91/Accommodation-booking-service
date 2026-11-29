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
    <section>
      <h1>My bookings</h1>

      <p>
        View and manage your reservations.
      </p>

      <div
        className="panel"
        aria-label="Booking statistics"
      >
        <p>Total: {bookings.length}</p>

        {filters
          .filter(item => item !== "all")
          .map(status => (
            <p key={status}>
              {status}:{" "}
              {
                bookings.filter(
                  item => item.status === status
                ).length
              }
            </p>
          ))}
      </div>

      <div
        className="active-filters"
        aria-label="Filter bookings"
      >
        {filters.map(item => (
          <button
            key={item}
            type="button"
            className="button-secondary"
            aria-pressed={filter === item}
            onClick={() => setFilter(item)}
          >
            {item.charAt(0).toUpperCase() +
              item.slice(1)}
          </button>
        ))}
      </div>

      {message && (
        <p role="status">{message}</p>
      )}

      {actionError && (
        <p role="alert">{actionError}</p>
      )}

      {visibleBookings.length === 0 ? (
        <div className="panel empty-state">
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
        visibleBookings.map(booking => {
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
              className="panel"
            >
              <h2>
                {accommodation?.title ||
                  `Accommodation #${booking.accommodationId}`}
              </h2>

              <p>
                Booking #{booking.id}
              </p>

              <p>
                Status: {booking.status}
              </p>

              <p>
                Check-in: {booking.checkIn}
              </p>

              <p>
                Check-out: {booking.checkOut}
              </p>

              <p>
                {nights} nights · {booking.guests} guests
              </p>

              {accommodation && (
                <p>
                  Estimated total:{" "}
                  {money(
                    nights *
                    accommodation.price_per_night
                  )}
                </p>
              )}

              <Link
                className="button"
                to={`/booking-confirmation/${booking.id}`}
              >
                View booking
              </Link>

              {" "}

              {booking.status !== "cancelled" && (
                <button
                  type="button"
                  className="button-secondary"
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
                    className="button-secondary"
                    to={`/accommodations/${accommodation.id}`}
                  >
                    Book again
                  </Link>
                )}
            </article>
          );
        })
      )}
    </section>
  );
}
