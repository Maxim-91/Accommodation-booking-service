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
    <section className="booking-page">
      <Link
        className="back"
        to={
          `/accommodations/${accommodation.id}` +
          (params.toString()
            ? `?${params.toString()}`
            : "")
        }
      >
        ← Back to accommodation
      </Link>

      <div className="booking-steps" aria-label="Booking progress">
        <span>1. Choose accommodation</span>
        <span aria-current="step">2. Your booking</span>
        <span>3. Confirmation</span>
      </div>

      <div className="booking-heading">
        <h1>Complete your booking</h1>
        <p>Review your stay and confirm your reservation.</p>
      </div>

      <div className="booking-layout">
        <form
          className="booking-form"
          onSubmit={handleSubmit}
          aria-busy={submitting}
        >
          <section className="panel booking-section">
            <h2>Your stay</h2>

            <div className="booking-fields">
              <label htmlFor="check-in">
                Check-in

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
              </label>

              <label htmlFor="check-out">
                Check-out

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
              </label>

              <label htmlFor="guests" className="full-width">
                Guests

                <input
                  id="guests"
                  type="number"
                  min={1}
                  max={accommodation.max_guests}
                  value={guests}
                  onChange={event =>
                    setGuests(Number(event.target.value))
                  }
                  disabled={submitting}
                  required
                />
              </label>
            </div>

            {validDates && validGuests && (
              <div
                role="status"
                className={
                  "booking-notice " +
                  (availability.loading
                    ? ""
                    : availability.error || !available
                      ? "availability-error"
                      : "availability-success")
                }
              >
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
                <p className="field-error" role="alert">
                  {availability.error}
                </p>

                <button
                  type="button"
                  className="button-secondary"
                  onClick={() => void availability.reload()}
                >
                  Try again
                </button>
              </>
            )}
          </section>

          <section className="panel booking-section">
            <h2>Guest information</h2>

            <dl className="booking-summary-list">
              <div>
                <dt>Full name</dt>
                <dd>{user?.full_name}</dd>
              </div>

              <div>
                <dt>Email address</dt>
                <dd>{user?.email}</dd>
              </div>
            </dl>
          </section>

          <section className="panel booking-section">
            <h2>Payment information</h2>

            <p className="notice">
              This is an educational service.
              No real payment is required.
            </p>

            <label className="booking-checkbox">
              <input
                type="checkbox"
                checked={accepted}
                onChange={event =>
                  setAccepted(event.target.checked)
                }
                disabled={submitting}
              />

              <span>
                I acknowledge the booking information.
              </span>
            </label>

            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="button confirm-booking-button"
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
          </section>
        </form>

        <aside className="panel booking-summary">
          <h2>Booking summary</h2>

          {accommodation.images[0] ? (
            <img
              className="booking-summary-image"
              src={accommodation.images[0]}
              alt={accommodation.title}
            />
          ) : (
            <div className="photo-fallback booking-summary-image">
              Image unavailable
            </div>
          )}

          <h3>{accommodation.title}</h3>
          <p>{accommodation.location}</p>

          <p className="muted">
            {accommodation.review_count > 0
              ? `${accommodation.rating.toFixed(1)} / 10`
              : "Not rated yet"}
          </p>

          <hr />

          <dl className="booking-summary-list">
            <div>
              <dt>Check-in</dt>
              <dd>{checkIn || "Not selected"}</dd>
            </div>

            <div>
              <dt>Check-out</dt>
              <dd>{checkOut || "Not selected"}</dd>
            </div>

            <div>
              <dt>Price per night</dt>
              <dd>{money(accommodation.price_per_night)}</dd>
            </div>

            <div>
              <dt>Nights</dt>
              <dd>{nights}</dd>
            </div>

            <div>
              <dt>Guests</dt>
              <dd>{guests}</dd>
            </div>
          </dl>

          <div className="booking-total">
            <span>Estimated total</span>
            <strong>{money(total)}</strong>
          </div>
        </aside>
      </div>
    </section>
  );
}
