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
    <section className="panel">
      <h1>{heading}</h1>

      <p role="status">
        Booking status: {booking.status}
      </p>

      <p>
        Booking reference: #{booking.id}
      </p>

      <h2>
        {accommodation?.title ||
          `Accommodation #${booking.accommodationId}`}
      </h2>

      {accommodation && (
        <p>{accommodation.location}</p>
      )}

      <h2>Reservation details</h2>

      <dl>
        <dt>Check-in</dt>
        <dd>{booking.checkIn}</dd>

        <dt>Check-out</dt>
        <dd>{booking.checkOut}</dd>

        <dt>Nights</dt>
        <dd>{nights}</dd>

        <dt>Guests</dt>
        <dd>{booking.guests}</dd>

        <dt>Guest name</dt>
        <dd>{user?.full_name}</dd>

        <dt>Email</dt>
        <dd>{user?.email}</dd>

        {accommodation && (
          <>
            <dt>Estimated total</dt>
            <dd>
              {money(
                nights *
                accommodation.price_per_night
              )}
            </dd>
          </>
        )}
      </dl>

      <p>
        Your reservation is stored in the
        booking system.
      </p>

      <Link
        className="button"
        to="/my-bookings"
      >
        View my bookings
      </Link>

      {" "}

      <Link to="/">
        Back to home
      </Link>
    </section>
  );
}
