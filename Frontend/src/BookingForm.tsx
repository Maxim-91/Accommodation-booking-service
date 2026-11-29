import { useEffect, useState } from "react";

import type {
  FormEvent
} from "react";

import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams
} from "react-router-dom";

import { useAccommodations } from "./AccommodationContext";
import { AccommodationLoadState } from "./AccommodationLoadState";

import {
  getAccommodation,
  money
} from "./data";

import {
  todayLocal
} from "./filters";

import {
  calculateNights,
  calculateTotalPrice
} from "./booking";

import {
  isAccommodationAvailable
} from "./availability";

import {
  useBookings
} from "./BookingContext";


// --------------------------------------------------
// Booking form page
// --------------------------------------------------

export function BookingForm() {
  const { id } = useParams();

  const { search } = useLocation();

  const [params] = useSearchParams();

  const navigate = useNavigate();

    const {
    addBooking,
    periods
  } = useBookings();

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
      const requested = Number(
        params.get("guests") || "1"
      );

      return (
        Number.isInteger(requested) &&
        requested >= 1
      )
        ? requested
        : 1;
    });

  const [firstName, setFirstName] =
    useState("");

  const [lastName, setLastName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [specialRequests, setSpecialRequests] =
    useState("");

  const [accepted, setAccepted] =
    useState(false);

  const [error, setError] =
    useState("");

  const [submitted, setSubmitted] =
    useState(false);

  const [imageFailed, setImageFailed] =
    useState(false);


  // Validate guest count after accommodation data loads.

  useEffect(() => {
    if (accommodation) {
      setGuests(currentGuests =>
        Math.max(
          1,
          Math.min(
            currentGuests,
            accommodation.max_guests
          )
        )
      );
    }
  }, [accommodation]);


  // Accommodation loading and API error states.

  if (loading || accommodationError) {
    return (
      <AccommodationLoadState
        loading={loading}
        error={accommodationError}
        reload={reload}
      />
    );
  }


  // Accommodation not found.

  if (!accommodation) {
    return (
      <section className="panel empty-state">
        <h1>Accommodation not found</h1>

        <p>
          This accommodation is no longer available.
        </p>

        <Link
          className="button"
          to="/accommodations"
        >
          Browse stays
        </Link>
      </section>
    );
  }


  // Price calculation.

  const today = todayLocal();

  const nights = calculateNights(
    checkIn,
    checkOut
  );

  const totalPrice = calculateTotalPrice(
    accommodation.price_per_night,
    nights
  );

  const datesSelected =
    Boolean(checkIn && checkOut);

  const validStayDates =
    datesSelected &&
    nights > 0 &&
    checkIn >= today;

  const available =
    validStayDates &&
    isAccommodationAvailable(
      accommodation.id,
      checkIn,
      checkOut,
      periods
    );


  // Submit booking.

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!accommodation) {
      setError("Accommodation not found.");
      return;
    }

    const bookingApiIntegrated = false;

    if (!bookingApiIntegrated) {
      setError("Booking API integration is not yet complete.");
      return;
    }

    if (!accommodation || submitted) {
      return;
    }

    setError("");

    if (!accepted) {
      setError(
        "Please confirm that you understand this is a demonstration booking."
      );

      return;
    }

    const result = addBooking({
      accommodationId: accommodation.id,
      checkIn,
      checkOut,
      guests,
      firstName,
      lastName,
      email,
      specialRequests
    });

    if (!result.success) {
      setError(result.error);
      return;
    }

    setSubmitted(true);

    navigate(
      `/booking-confirmation/${result.booking.id}`,
      { replace: true }
    );
  }


  // Render page.

  return (
    <div className="booking-page">

      <Link
        className="back"
        to={`/accommodations/${accommodation.id}${search}`}
      >
        ← Back to accommodation details
      </Link>

      <div
        className="booking-steps"
        aria-label="Booking progress"
      >
        <span>1. Choose accommodation</span>

        <span aria-current="step">
          2. Your details
        </span>

        <span>3. Confirmation</span>
      </div>

      <div className="booking-heading">
        <p className="eyebrow">
          Complete your reservation
        </p>

        <h1>Review & confirm booking</h1>

        <p>
          Review your stay and enter your guest details.
        </p>
      </div>

      <div className="booking-layout">

        <form
          className="booking-form"
          onSubmit={handleSubmit}
        >

          {/* Stay information */}

          <section
            className="panel booking-section"
            aria-labelledby="stay-heading"
          >
            <h2 id="stay-heading">
              Your stay
            </h2>

            <div className="booking-fields">

              <label>
                Check-in

                <input
                  type="date"
                  value={checkIn}
                  min={today}
                  onChange={event =>
                    setCheckIn(event.target.value)
                  }
                  required
                />
              </label>

              <label>
                Check-out

                <input
                  type="date"
                  value={checkOut}
                  min={checkIn || today}
                  onChange={event =>
                    setCheckOut(event.target.value)
                  }
                  required
                />
              </label>

              <label className="full-width">
                Guests

                <select
                  value={guests}
                  onChange={event =>
                    setGuests(
                      Number(event.target.value)
                    )
                  }
                  required
                >
                  {Array.from(
                    {
                      length:
                        accommodation.max_guests
                    },
                    (_, index) => index + 1
                  ).map(number => (
                    <option
                      key={number}
                      value={number}
                    >
                      {number} {
                        number === 1
                          ? "guest"
                          : "guests"
                      }
                    </option>
                  ))}
                </select>
              </label>

            </div>

            <p className="muted">
              Maximum capacity:
              {" "}
              {accommodation.max_guests}
              {" "}
              guests.
            </p>

            {datesSelected && (
              <p
                className={
                  available
                    ? "availability-success"
                    : "availability-error"
                }
                role="status"
              >
                {!validStayDates
                  ? "Please select valid future or current stay dates."
                  : available
                    ? "Available for the selected dates."
                    : "Not available for the selected dates."
                }
              </p>
            )}

          </section>


          {/* Guest details */}

          <section
            className="panel booking-section"
            aria-labelledby="guest-heading"
          >
            <h2 id="guest-heading">
              Guest details
            </h2>

            <p className="muted">
              Use fictional guest information only.
            </p>

            <div className="booking-fields">

              <label>
                First name

                <input
                  type="text"
                  value={firstName}
                  onChange={event =>
                    setFirstName(event.target.value)
                  }
                  placeholder="Alex"
                  maxLength={80}
                  required
                />
              </label>

              <label>
                Last name

                <input
                  type="text"
                  value={lastName}
                  onChange={event =>
                    setLastName(event.target.value)
                  }
                  placeholder="Example"
                  maxLength={80}
                  required
                />
              </label>

              <label className="full-width">
                Email address

                <input
                  type="email"
                  value={email}
                  onChange={event =>
                    setEmail(event.target.value)
                  }
                  placeholder="alex@example.com"
                  maxLength={254}
                  required
                />
              </label>

            </div>

            <p className="muted">
              No real confirmation email will be sent.
            </p>

          </section>


          {/* Special requests */}

          <section
            className="panel booking-section"
            aria-labelledby="requests-heading"
          >
            <h2 id="requests-heading">
              Special requests
            </h2>

            <label>
              Additional information (optional)

              <textarea
                value={specialRequests}
                onChange={event =>
                  setSpecialRequests(
                    event.target.value
                  )
                }
                placeholder="Enter any special requests..."
                rows={4}
                maxLength={500}
              />
            </label>

            <p className="muted">
              {specialRequests.length}/500 characters
            </p>

          </section>


          {/* Payment information */}

          <section
            className="panel booking-section"
            aria-labelledby="payment-heading"
          >
            <h2 id="payment-heading">
              Payment information
            </h2>

            <div className="booking-notice">
              This is a demonstration booking.
              No real payment is required.
            </div>

            <p>
              You will not be charged for this reservation.
            </p>

          </section>


          {/* Booking agreement */}

          <section className="panel booking-section">

            <label className="booking-checkbox">
              <input
                type="checkbox"
                checked={accepted}
                onChange={event =>
                  setAccepted(event.target.checked)
                }
                required
              />

              <span>
                I understand that this is a
                demonstration booking and that
                no real reservation or payment
                will be made.
              </span>
            </label>

            {error && (
              <p
                className="error"
                role="alert"
              >
                {error}
              </p>
            )}

            <button
              className="confirm-booking-button"
              type="submit"
              disabled={
                submitted ||
                !available ||
                !accepted
              }
            >
              {submitted
                ? "Confirming..."
                : "Confirm booking"
              }
            </button>

            <p className="muted">
              Booking information is stored
              temporarily in application memory.
            </p>

          </section>

        </form>


        {/* Booking summary */}

        <aside
          className="panel booking-summary"
          aria-labelledby="summary-heading"
        >

          {!imageFailed &&
            accommodation.images[0] ? (
              <img
                className="booking-summary-image"
                src={accommodation.images[0]}
                alt={accommodation.title}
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

          <p className="eyebrow">
            Selected accommodation
          </p>

          <h2>{accommodation.title}</h2>

          <p className="muted">
            {accommodation.location}
          </p>

          <span className="rating">
            {accommodation.rating.toFixed(1)} / 10
          </span>

          <hr />

          <h2 id="summary-heading">
            Booking summary
          </h2>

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
              <dt>Guests</dt>
              <dd>{guests}</dd>
            </div>

            <div>
              <dt>Nights</dt>
              <dd>{nights}</dd>
            </div>

          </dl>

          <hr />

          <h2>Price summary</h2>

          <dl className="booking-summary-list">

            <div>
              <dt>Price per night</dt>
              <dd>
                {money(
                  accommodation.price_per_night
                )}
              </dd>
            </div>

            <div>
              <dt>Number of nights</dt>
              <dd>{nights}</dd>
            </div>

            <div>
              <dt>Additional fees</dt>
              <dd>{money(0)}</dd>
            </div>

          </dl>

          <div
            className="booking-total"
            aria-live="polite"
          >
            <span>Total price</span>

            <strong>
              {money(totalPrice)}
            </strong>
          </div>

          <p className="muted">
            No real payment required.
          </p>

        </aside>

      </div>

    </div>
  );
}
