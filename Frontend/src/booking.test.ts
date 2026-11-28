
import test from "node:test";

import assert from "node:assert/strict";

import type {
  Accommodation
} from "./data.ts";

import type {
  BookingInput
} from "./booking.ts";

import type {
  OccupiedPeriod
} from "./availability.ts";

import {
  calculateNights,
  calculateTotalPrice,
  validateBooking,
  createBooking,
  getOccupiedPeriods
} from "./booking.ts";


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
  review_count: 10
};

const input: BookingInput = {
  accommodationId: 1,
  checkIn: "2027-06-15",
  checkOut: "2027-06-20",
  guests: 2,
  firstName: "Alex",
  lastName: "Example",
  email: "alex@example.com",
  specialRequests: ""
};

const periods: OccupiedPeriod[] = [
  {
    accommodationId: 1,
    checkIn: "2027-06-10",
    checkOut: "2027-06-15"
  }
];


// --------------------------------------------------
// Night calculation
// --------------------------------------------------

test("calculates number of nights", () => {
  assert.equal(
    calculateNights(
      "2027-06-15",
      "2027-06-20"
    ),
    5
  );
});

test("calculates nights across months", () => {
  assert.equal(
    calculateNights(
      "2027-06-29",
      "2027-07-02"
    ),
    3
  );
});

test("calculates nights across years", () => {
  assert.equal(
    calculateNights(
      "2027-12-30",
      "2028-01-02"
    ),
    3
  );
});

test("handles leap years", () => {
  assert.equal(
    calculateNights(
      "2028-02-28",
      "2028-03-01"
    ),
    2
  );
});

test("returns zero for missing dates", () => {
  assert.equal(
    calculateNights("", ""),
    0
  );
});

test("returns zero for identical dates", () => {
  assert.equal(
    calculateNights(
      "2027-06-15",
      "2027-06-15"
    ),
    0
  );
});

test("returns zero for reversed dates", () => {
  assert.equal(
    calculateNights(
      "2027-06-20",
      "2027-06-15"
    ),
    0
  );
});

test("returns zero for invalid calendar dates", () => {
  assert.equal(
    calculateNights(
      "2027-02-30",
      "2027-03-05"
    ),
    0
  );
});


// --------------------------------------------------
// Price calculation
// --------------------------------------------------

test("calculates total booking price", () => {
  assert.equal(
    calculateTotalPrice(218, 5),
    1090
  );
});

test("handles decimal nightly prices", () => {
  assert.equal(
    calculateTotalPrice(99.99, 3),
    299.97
  );
});

test("rejects negative nightly price", () => {
  assert.equal(
    calculateTotalPrice(-100, 3),
    0
  );
});

test("rejects zero nights", () => {
  assert.equal(
    calculateTotalPrice(218, 0),
    0
  );
});

test("rejects fractional nights", () => {
  assert.equal(
    calculateTotalPrice(218, 2.5),
    0
  );
});


// --------------------------------------------------
// Booking validation
// --------------------------------------------------

test("accepts valid booking data", () => {
  assert.equal(
    validateBooking(
      input,
      accommodation,
      periods,
      today
    ),
    null
  );
});

test("rejects missing accommodation", () => {
  assert.ok(
    validateBooking(
      input,
      undefined,
      periods,
      today
    )
  );
});

test("rejects inactive accommodation", () => {
  assert.ok(
    validateBooking(
      input,
      {
        ...accommodation,
        is_active: false
      },
      periods,
      today
    )
  );
});

test("rejects mismatched accommodation ID", () => {
  assert.ok(
    validateBooking(
      {
        ...input,
        accommodationId: 2
      },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects missing dates", () => {
  assert.ok(
    validateBooking(
      {
        ...input,
        checkIn: ""
      },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects past dates", () => {
  assert.ok(
    validateBooking(
      {
        ...input,
        checkIn: "2026-06-15",
        checkOut: "2026-06-20"
      },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects checkout before check-in", () => {
  assert.ok(
    validateBooking(
      {
        ...input,
        checkIn: "2027-06-20",
        checkOut: "2027-06-15"
      },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects too many guests", () => {
  assert.ok(
    validateBooking(
      {
        ...input,
        guests: 5
      },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects zero guests", () => {
  assert.ok(
    validateBooking(
      {
        ...input,
        guests: 0
      },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects fractional guest count", () => {
  assert.ok(
    validateBooking(
      {
        ...input,
        guests: 2.5
      },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects missing guest name", () => {
  assert.ok(
    validateBooking(
      {
        ...input,
        firstName: " "
      },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects invalid email address", () => {
  assert.ok(
    validateBooking(
      {
        ...input,
        email: "invalid-email"
      },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects excessively long special requests", () => {
  assert.ok(
    validateBooking(
      {
        ...input,
        specialRequests: "a".repeat(501)
      },
      accommodation,
      periods,
      today
    )
  );
});

test("rejects overlapping booking dates", () => {
  assert.ok(
    validateBooking(
      {
        ...input,
        checkIn: "2027-06-12",
        checkOut: "2027-06-17"
      },
      accommodation,
      periods,
      today
    )
  );
});

test("allows booking on previous checkout date", () => {
  assert.equal(
    validateBooking(
      input,
      accommodation,
      periods,
      today
    ),
    null
  );
});


// --------------------------------------------------
// Booking creation
// --------------------------------------------------

test("creates confirmed booking", () => {
  const result = createBooking(
    input,
    accommodation,
    periods,
    today
  );

  assert.equal(result.success, true);

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.equal(
    result.booking.status,
    "confirmed"
  );

  assert.equal(result.booking.nights, 5);

  assert.equal(
    result.booking.totalPrice,
    1090
  );

  assert.ok(result.booking.id);
});

test("creates unique booking identifiers", () => {
  const first = createBooking(
    input,
    accommodation,
    periods,
    today
  );

  const second = createBooking(
    input,
    accommodation,
    periods,
    today
  );

  if (!first.success || !second.success) {
    assert.fail("Booking creation failed.");
  }

  assert.notEqual(
    first.booking.id,
    second.booking.id
  );
});

test("stores accommodation snapshot", () => {
  const result = createBooking(
    input,
    accommodation,
    periods,
    today
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.equal(
    result.booking.accommodationTitle,
    accommodation.title
  );

  assert.equal(
    result.booking.pricePerNight,
    accommodation.price_per_night
  );
});

test("trims guest information", () => {
  const result = createBooking(
    {
      ...input,
      firstName: " Alex ",
      lastName: " Example ",
      email: " alex@example.com "
    },
    accommodation,
    periods,
    today
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.equal(
    result.booking.firstName,
    "Alex"
  );

  assert.equal(
    result.booking.email,
    "alex@example.com"
  );
});

test("does not create invalid booking", () => {
  const result = createBooking(
    {
      ...input,
      guests: 10
    },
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
  const result = createBooking(
    input,
    accommodation,
    periods,
    today
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  const combined = getOccupiedPeriods(
    [result.booking],
    periods
  );

  assert.equal(combined.length, 2);

  assert.deepEqual(combined[1], {
    accommodationId: 1,
    checkIn: input.checkIn,
    checkOut: input.checkOut
  });
});

test("rejects a second overlapping booking", () => {
  const first = createBooking(
    input,
    accommodation,
    periods,
    today
  );

  if (!first.success) {
    assert.fail(first.error);
  }

  const updatedPeriods =
    getOccupiedPeriods(
      [first.booking],
      periods
    );

  const second = createBooking(
    input,
    accommodation,
    updatedPeriods,
    today
  );

  assert.equal(second.success, false);
});

test("allows a non-overlapping second booking", () => {
  const first = createBooking(
    input,
    accommodation,
    periods,
    today
  );

  if (!first.success) {
    assert.fail(first.error);
  }

  const updatedPeriods =
    getOccupiedPeriods(
      [first.booking],
      periods
    );

  const second = createBooking(
    {
      ...input,
      checkIn: "2027-06-20",
      checkOut: "2027-06-25"
    },
    accommodation,
    updatedPeriods,
    today
  );

  assert.equal(second.success, true);
});

test("cancelled bookings do not block availability", () => {
  const result = createBooking(
    input,
    accommodation,
    periods,
    today
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  const combined = getOccupiedPeriods(
    [
      {
        ...result.booking,
        status: "cancelled"
      }
    ],
    periods
  );

  assert.deepEqual(
    combined,
    periods
  );
});
