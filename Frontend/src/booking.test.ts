import test from "node:test";
import assert from "node:assert/strict";
import type { Accommodation } from "./data.ts";
import type { BookingInput } from "./booking.ts";
import type { OccupiedPeriod } from "./availability.ts";
import {
  calculateNights,
  calculateTotalPrice,
  validateBooking,
  createBooking,
  getOccupiedPeriods,
  cancelBooking,
} from "./booking.ts";
import { isAccommodationAvailable } from "./availability.ts";

// --------------------------------------------------
// Test data
// --------------------------------------------------

const today = "2027-01-01";

const accommodation: Accommodation = {
  id: 1,
  title: "Kyoto Test Villa",
  location: "Kyoto, Japan",
  description: "Test accommodation",
  price_per_night: 218,
  max_guests: 4,
  is_active: true,
  amenities: [],
  images: [],
  rating: 9.2,
  review_count: 10,
};

const input: BookingInput = {
  accommodationId: 1,
  checkIn: "2027-06-15",
  checkOut: "2027-06-20",
  guests: 2,
  firstName: "Alex",
  lastName: "Example",
  email: "alex@example.com",
  specialRequests: "",
};

const periods: OccupiedPeriod[] = [
  {
    accommodationId: 1,
    checkIn: "2027-06-10",
    checkOut: "2027-06-15",
  },
];

// --------------------------------------------------
// Night calculation
// --------------------------------------------------

test("calculates number of nights", () => {
  assert.equal(calculateNights("2027-06-15", "2027-06-20"), 5);
});

test("calculates nights across months", () => {
  assert.equal(calculateNights("2027-06-29", "2027-07-02"), 3);
});

test("calculates nights across years", () => {
  assert.equal(calculateNights("2027-12-30", "2028-01-02"), 3);
});

test("handles leap years", () => {
  assert.equal(calculateNights("2028-02-28", "2028-03-01"), 2);
});

test("returns zero for missing dates", () => {
  assert.equal(calculateNights("", ""), 0);
});

test("returns zero for identical dates", () => {
  assert.equal(calculateNights("2027-06-15", "2027-06-15"), 0);
});

test("returns zero for reversed dates", () => {
  assert.equal(calculateNights("2027-06-20", "2027-06-15"), 0);
});

test("returns zero for invalid calendar dates", () => {
  assert.equal(calculateNights("2027-02-30", "2027-03-05"), 0);
});

// --------------------------------------------------
// Price calculation
// --------------------------------------------------

test("calculates total booking price", () => {
  assert.equal(calculateTotalPrice(218, 5), 1090);
});

test("handles decimal nightly prices", () => {
  assert.equal(calculateTotalPrice(99.99, 3), 299.97);
});

test("rejects negative nightly price", () => {
  assert.equal(calculateTotalPrice(-100, 3), 0);
});

test("rejects zero nights", () => {
  assert.equal(calculateTotalPrice(218, 0), 0);
});

test("rejects fractional nights", () => {
  assert.equal(calculateTotalPrice(218, 2.5), 0);
});

// --------------------------------------------------
// Booking validation
// --------------------------------------------------

test("accepts valid booking data", () => {
  assert.equal(validateBooking(input, accommodation, periods, today), null);
});

test("rejects missing accommodation", () => {
  assert.ok(validateBooking(input, undefined, periods, today));
});

test("rejects inactive accommodation", () => {
  assert.ok(
    validateBooking(
      input,
      { ...accommodation, is_active: false },
      periods,
      today
    )
  );
});

test("rejects mismatched accommodation ID", () => {
  assert.ok(
    validateBooking({ ...input, accommodationId: 2 }, accommodation, periods, today)
  );
});

test("rejects missing dates", () => {
  assert.ok(
    validateBooking({ ...input, checkIn: "" }, accommodation, periods, today)
  );
});

test("rejects past dates", () => {
  assert.ok(
    validateBooking(
      { ...input, checkIn: "2026-06-15", checkOut: "2026-06-20" },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects checkout before check-in", () => {
  assert.ok(
    validateBooking(
      { ...input, checkIn: "2027-06-20", checkOut: "2027-06-15" },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects too many guests", () => {
  assert.ok(
    validateBooking({ ...input, guests: 5 }, accommodation, periods, today)
  );
});

test("rejects zero guests", () => {
  assert.ok(
    validateBooking({ ...input, guests: 0 }, accommodation, periods, today)
  );
});

test("rejects fractional guest count", () => {
  assert.ok(
    validateBooking({ ...input, guests: 2.5 }, accommodation, periods, today)
  );
});

test("rejects missing guest name", () => {
  assert.ok(
    validateBooking({ ...input, firstName: " " }, accommodation, periods, today)
  );
});

test("rejects invalid email address", () => {
  assert.ok(
    validateBooking(
      { ...input, email: "invalid-email" },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects excessively long special requests", () => {
  assert.ok(
    validateBooking(
      { ...input, specialRequests: "a".repeat(501) },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects overlapping booking dates", () => {
  assert.ok(
    validateBooking(
      { ...input, checkIn: "2027-06-12", checkOut: "2027-06-17" },
      accommodation,
      periods,
      today
    )
  );
});

test("allows booking on previous checkout date", () => {
  assert.equal(validateBooking(input, accommodation, periods, today), null);
});

// --------------------------------------------------
// Booking creation
// --------------------------------------------------

test("creates confirmed booking", () => {
  const result = createBooking(input, accommodation, periods, today);

  assert.equal(result.success, true);
  if (!result.success) {
    assert.fail(result.error);
  }

  assert.equal(result.booking.status, "confirmed");
  assert.equal(result.booking.nights, 5);
  assert.equal(result.booking.totalPrice, 1090);
  assert.ok(result.booking.id);
});

test("creates unique booking identifiers", () => {
  const first = createBooking(input, accommodation, periods, today);
  const second = createBooking(input, accommodation, periods, today);

  if (!first.success || !second.success) {
    assert.fail("Booking creation failed.");
  }

  assert.notEqual(first.booking.id, second.booking.id);
});

test("stores accommodation snapshot", () => {
  const result = createBooking(input, accommodation, periods, today);

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.equal(result.booking.accommodationTitle, accommodation.title);
  assert.equal(result.booking.pricePerNight, accommodation.price_per_night);
});

test("trims guest information", () => {
  const result = createBooking(
    {
      ...input,
      firstName: " Alex ",
      lastName: " Example ",
      email: " alex@example.com ",
    },
    accommodation,
    periods,
    today
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.equal(result.booking.firstName, "Alex");
  assert.equal(result.booking.email, "alex@example.com");
});

test("does not create invalid booking", () => {
  const result = createBooking(
    { ...input, guests: 10 },
    accommodation,
    periods,
    today
  );

  assert.equal(result.success, false);
});

// --------------------------------------------------
// Booking availability state
// --------------------------------------------------

test("combines sample and confirmed booking periods", () => {
  const result = createBooking(input, accommodation, periods, today);

  if (!result.success) {
    assert.fail(result.error);
  }

  const combined = getOccupiedPeriods([result.booking], periods);

  assert.equal(combined.length, 2);
  assert.deepEqual(combined[1], {
    accommodationId: 1,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
  });
});

test("rejects a second overlapping booking", () => {
  const first = createBooking(input, accommodation, periods, today);

  if (!first.success) {
    assert.fail(first.error);
  }

  const updatedPeriods = getOccupiedPeriods([first.booking], periods);
  const second = createBooking(input, accommodation, updatedPeriods, today);

  assert.equal(second.success, false);
});

test("allows a non-overlapping second booking", () => {
  const first = createBooking(input, accommodation, periods, today);

  if (!first.success) {
    assert.fail(first.error);
  }

  const updatedPeriods = getOccupiedPeriods([first.booking], periods);
  const second = createBooking(
    { ...input, checkIn: "2027-06-20", checkOut: "2027-06-25" },
    accommodation,
    updatedPeriods,
    today
  );

  assert.equal(second.success, true);
});

test("cancelled bookings do not block availability", () => {
  const result = createBooking(input, accommodation, periods, today);

  if (!result.success) {
    assert.fail(result.error);
  }

  const combined = getOccupiedPeriods(
    [{ ...result.booking, status: "cancelled" }],
    periods
  );

  assert.deepEqual(combined, periods);
});

// --------------------------------------------------
// Issue #25 — Booking cancellation
// --------------------------------------------------

test("cancels a confirmed booking", () => {
  const created = createBooking(input, accommodation, periods, today);

  assert.equal(created.success, true);
  if (!created.success) {
    assert.fail(created.error);
  }

  const result = cancelBooking([created.booking], created.booking.id);

  assert.equal(result.success, true);
  if (!result.success) {
    assert.fail(result.error);
  }

  assert.equal(result.booking.status, "cancelled");
});

test("rejects cancellation of an unknown booking", () => {
  const result = cancelBooking([], "unknown-booking");

  assert.equal(result.success, false);
  if (result.success) {
    assert.fail("Unknown booking should not be cancelled.");
  }

  assert.equal(result.error, "Booking not found.");
});

test("rejects repeated cancellation", () => {
  const created = createBooking(input, accommodation, periods, today);

  if (!created.success) {
    assert.fail(created.error);
  }

  const firstCancellation = cancelBooking([created.booking], created.booking.id);

  if (!firstCancellation.success) {
    assert.fail(firstCancellation.error);
  }

  const secondCancellation = cancelBooking(
    [firstCancellation.booking],
    created.booking.id
  );

  assert.equal(secondCancellation.success, false);
  if (secondCancellation.success) {
    assert.fail("Repeated cancellation should fail.");
  }

  assert.equal(
    secondCancellation.error,
    "This booking has already been cancelled."
  );
});

test("cancellation does not mutate the original booking", () => {
  const created = createBooking(input, accommodation, periods, today);

  if (!created.success) {
    assert.fail(created.error);
  }

  const original = created.booking;
  const result = cancelBooking([original], original.id);

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.equal(original.status, "confirmed");
  assert.equal(result.booking.status, "cancelled");
  assert.notEqual(result.booking, original);
});

test("cancellation preserves booking information", () => {
  const created = createBooking(input, accommodation, periods, today);

  if (!created.success) {
    assert.fail(created.error);
  }

  const result = cancelBooking([created.booking], created.booking.id);

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.deepEqual(result.booking, {
    ...created.booking,
    status: "cancelled",
  });
});

test("cancelled booking releases occupied dates", () => {
  const created = createBooking(input, accommodation, periods, today);

  if (!created.success) {
    assert.fail(created.error);
  }

  const occupiedBefore = getOccupiedPeriods([created.booking], []);

  assert.equal(
    isAccommodationAvailable(
      input.accommodationId,
      input.checkIn,
      input.checkOut,
      occupiedBefore
    ),
    false
  );

  const result = cancelBooking([created.booking], created.booking.id);

  if (!result.success) {
    assert.fail(result.error);
  }

  const occupiedAfter = getOccupiedPeriods([result.booking], []);

  assert.equal(
    isAccommodationAvailable(
      input.accommodationId,
      input.checkIn,
      input.checkOut,
      occupiedAfter
    ),
    true
  );
});

test("allows a new booking after cancellation", () => {
  const first = createBooking(input, accommodation, periods, today);

  if (!first.success) {
    assert.fail(first.error);
  }

  const cancelled = cancelBooking([first.booking], first.booking.id);

  if (!cancelled.success) {
    assert.fail(cancelled.error);
  }

  const currentPeriods = getOccupiedPeriods([cancelled.booking], periods);
  const second = createBooking(input, accommodation, currentPeriods, today);

  assert.equal(second.success, true);
  if (!second.success) {
    assert.fail(second.error);
  }

  assert.notEqual(first.booking.id, second.booking.id);
  assert.equal(cancelled.booking.status, "cancelled");
  assert.equal(second.booking.status, "confirmed");
});

test("cancellation does not affect other bookings", () => {
  const first = createBooking(input, accommodation, periods, today);

  if (!first.success) {
    assert.fail(first.error);
  }

  const secondInput: BookingInput = {
    ...input,
    checkIn: "2027-06-25",
    checkOut: "2027-06-30",
  };

  const second = createBooking(
    secondInput,
    accommodation,
    getOccupiedPeriods([first.booking], periods),
    today
  );

  if (!second.success) {
    assert.fail(second.error);
  }

  const bookings = [first.booking, second.booking];
  const result = cancelBooking(bookings, first.booking.id);

  if (!result.success) {
    assert.fail(result.error);
  }

  const updatedBookings = bookings.map((booking) =>
    booking.id === first.booking.id ? result.booking : booking
  );

  assert.equal(updatedBookings.length, 2);
  assert.equal(updatedBookings[0].status, "cancelled");
  assert.equal(updatedBookings[1].status, "confirmed");
  assert.deepEqual(updatedBookings[1], second.booking);

  const remainingPeriods = getOccupiedPeriods(updatedBookings, []);

  assert.equal(remainingPeriods.length, 1);
  assert.equal(remainingPeriods[0].checkIn, secondInput.checkIn);
});

test("cancellation preserves sample occupied periods", () => {
  const created = createBooking(input, accommodation, periods, today);

  if (!created.success) {
    assert.fail(created.error);
  }

  const result = cancelBooking([created.booking], created.booking.id);

  if (!result.success) {
    assert.fail(result.error);
  }

  const remainingPeriods = getOccupiedPeriods([result.booking], periods);

  assert.deepEqual(remainingPeriods, periods);
  assert.equal(
    isAccommodationAvailable(1, "2027-06-10", "2027-06-15", remainingPeriods),
    false
  );
});
