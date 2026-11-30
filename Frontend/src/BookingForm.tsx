import {
  useRef,
  useState
} from "react";

import {
  Link,
  useNavigate,
  useParams,
  useSearchParams
} from "react-router-dom";

import { useAuth } from "./AuthContext";
import { useBookings } from "./BookingContext";

import {
  useAccommodations
} from "./AccommodationContext";

import {
  AccommodationLoadState
} from "./AccommodationLoadState";

import {
  useAvailableAccommodations
} from "./useAvailableAccommodations";

import {
  getAccommodation,
  money
} from "./data";

import {
  calculateNights
} from "./booking";

import { todayLocal } from "./filters";

export function BookingForm() {
  const { id } = useParams();

  const [params] = useSearchParams();

  const navigate = useNavigate();

  const { user } = useAuth();

  const { addBooking } = useBookings();

  const {
    accommodations,
    loading,
    error: accommodationError,
    reload
  } = useAccommodations();

  const accommodation = getAccommodation(
    accommodations,
    id || ""
  );

  const [checkIn, setCheckIn] =
    useState(params.get("checkIn") || "");

  const [checkOut, setCheckOut] =
    useState(params.get("checkOut") || "");

  const [guests, setGuests] =
    useState(() => {
      const value = Number(
        params.get("guests") || "1"
      );

      return Number.isInteger(value) &&
        value > 0
        ? value
        : 1;
    });

  const [accepted, setAccepted] =
    useState(false);

  const [submitting, setSubmitting] =
    useState(false);

  const [error, setError] =
    useState("");

  const busyRef = useRef(false);

  const nights =
    calculateNights(checkIn, checkOut);

  const validDates =
    Boolean(checkIn && checkOut) &&
    checkIn >= todayLocal() &&
    checkOut > checkIn &&
    nights > 0;

  const validGuests =
    Number.isInteger(guests) &&
    guests >= 1 &&
    guests <= (
      accommodation?.max_guests || 0
    );

  const availability =
    useAvailableAccommodations(
      checkIn,
      checkOut,
      guests,
      validDates && validGuests
    );

  const available =
    availability.accommodations.some(
      item => item.id === accommodation?.id
    );

  if (loading || accommodationError) {
    return (
      <AccommodationLoadState
        loading={loading}
        error={accommodationError}
        reload={reload}
      />
    );
  }

  if (!accommodation) {
    return (
      <section className="panel empty-state">
        <h1>Accommodation not found</h1>

        <Link
          className="button"
          to="/accommodations"
        >
          Browse accommodations
        </Link>
      </section>
    );
  }

  const total =
    nights > 0
      ? nights * accommodation.price_per_night
      : 0;

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busyRef.current) {
      return;
    }

    setError("");

    if (!accommodation || !user) {
      setError("Accommodation or user information is missing.");
      return;
    }

    if (!validDates || !validGuests) {
      setError("Please enter valid booking dates and guest count.");
      return;
    }

    if (!accepted) {
      setError("Please acknowledge the booking information.");
      return;
    }

    if (
      availability.loading ||
      availability.error ||
      !available
    ) {
      setError("Please verify accommodation availability before booking.");
      return;
    }

    busyRef.current = true;
    setSubmitting(true);

    try {
      const result = await addBooking({
        accommodation_id: accommodation.id,
        check_in: checkIn,
        check_out: checkOut,
        guests
      });

      if (!result.success) {
        setError(result.error);
        void availability.reload();
        return;
      }

      navigate(
        `/booking-confirmation/${result.booking.id}`,
        { replace: true }
      );
    } finally {
      busyRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <>
      <Link
        className="back"
        to={ `/accommodations/${accommodation.id}` + (params.toString() ? `?${params.toString()}` : "") } >
        ← Back to accommodation
      </Link>

      <h1>Complete your booking</h1>

      <div className="detail-layout">
        <form
          className="panel"
          onSubmit={handleSubmit}
          aria-busy={submitting}
        >
          <h2>Your stay</h2>

          <label htmlFor="check-in">
            Check-in
          </label>

          <input
            id="check-in"
            type="date"
            min={todayLocal()}
            value={checkIn}
            onChange={event =>
              setCheckIn(event.target.value)
            }
            disabled={submitting}
            required
          />

          <label htmlFor="check-out">
            Check-out
          </label>

          <input
            id="check-out"
            type="date"
            min={checkIn || todayLocal()}
            value={checkOut}
            onChange={event =>
              setCheckOut(event.target.value)
            }
            disabled={submitting}
            required
          />

          <label htmlFor="guests">
            Guests
          </label>

          <input
            id="guests"
            type="number"
            min={1}
            max={accommodation.max_guests}
            value={guests}
            onChange={event =>
              setGuests(
                Number(event.target.value)
              )
            }
            disabled={submitting}
            required
          />

          {validDates && validGuests && (
            <div role="status">
              {availability.loading
                ? "Checking availability..."
                : availability.error
                  ? "Unable to check availability."
                  : available
                    ? "Available for your selected dates."
                    : "Unavailable for your selected dates."}
            </div>
          )}

          {availability.error && (
            <>
              <p role="alert">
                {availability.error}
              </p>

              <button
                type="button"
                onClick={() =>
                  void availability.reload()
                }
              >
                Try again
              </button>
            </>
          )}

          <h2>Guest information</h2>

          <p>{user?.full_name}</p>
          <p>{user?.email}</p>

          <h2>Payment information</h2>

          <p>
            This is an educational service.
            No real payment is required.
          </p>

          <label>
            <input
              type="checkbox"
              checked={accepted}
              onChange={event =>
                setAccepted(
                  event.target.checked
                )
              }
              disabled={submitting}
            />

            I acknowledge the booking information.
          </label>

          {error && (
            <p role="alert">{error}</p>
          )}

          <button
            type="submit"
            className="button"
            disabled={
              submitting ||
              !validDates ||
              !validGuests ||
              !accepted ||
              availability.loading ||
              Boolean(availability.error) ||
              !available
            }
          >
            {submitting
              ? "Submitting booking..."
              : "Confirm booking"}
          </button>
        </form>

        <aside className="panel booking">
          <h2>Booking summary</h2>

          <h3>{accommodation.title}</h3>

          <p>{accommodation.location}</p>

          {accommodation.images[0] ? (
            <img
              src={accommodation.images[0]}
              alt={accommodation.title}
            />
          ) : (
            <p>Image unavailable</p>
          )}

          <p>
            {accommodation.review_count > 0
              ? `${accommodation.rating.toFixed(1)} / 10`
              : "Not rated yet"}
          </p>

          <p>
            {money(
              accommodation.price_per_night
            )} per night
          </p>

          <p>{nights} nights</p>

          <p>{guests} guests</p>

          <h3>Estimated total</h3>

          <strong className="big-price">
            {money(total)}
          </strong>
        </aside>
      </div>
    </>
  );
}
