import test from "node:test";
import assert from "node:assert/strict";

import type { Accommodation } from "./data.ts";
import type { Booking, BookingInput } from "./booking.ts";

import {
  readFilters,
  validateFilters,
  filterAccommodations
} from "./filters.ts";

import {
  createBooking,
  cancelBooking,
  getOccupiedPeriods
} from "./booking.ts";

import {
  registerAccount,
  authenticateAccount
} from "./auth.ts";


// ==========================================
// Issue #28 — Main frontend user journey
// ==========================================

const today = "2027-01-01";

const accommodations: Accommodation[] = [
  {
    id: 1,
    title: "Kyoto Machiya Heritage Villa",
    description: "Demonstration accommodation",
    location: "Kyoto, Japan",
    price_per_night: 218,
    max_guests: 4,
    is_active: true,
    amenities: [],
    images: [],
    rating: 9.6,
    review_count: 412
  },
  {
    id: 2,
    title: "Barcelona City Apartment",
    description: "Demonstration accommodation",
    location: "Barcelona, Spain",
    price_per_night: 125,
    max_guests: 2,
    is_active: true,
    amenities: [],
    images: [],
    rating: 8.7,
    review_count: 74
  }
];

const registration = {
  full_name: "Alex Example",
  email: "alex@example.com",
  password: "DemoPass2027!",
  confirmPassword: "DemoPass2027!"
};

const bookingInput: BookingInput = {
  accommodationId: 1,
  checkIn: "2027-06-15",
  checkOut: "2027-06-20",
  guests: 2,
  firstName: "Alex",
  lastName: "Example",
  email: "alex@example.com",
  specialRequests: ""
};


// --------------------------------------------------
// Complete successful user journey
// --------------------------------------------------

test("user can register, sign in, search, book, cancel and book again", async () => {

  // 1. Register a demonstration account.

  const registrationResult = await registerAccount(
    registration,
    []
  );

  if (!registrationResult.success) {
    assert.fail(registrationResult.error);
  }

  const account = registrationResult.account;

  assert.equal(
    account.user.email,
    registration.email
  );


  // 2. Sign in.

  const loginResult = await authenticateAccount(
    {
      email: registration.email,
      password: registration.password
    },
    [account]
  );

  if (!loginResult.success) {
    assert.fail(loginResult.error);
  }

  assert.equal(
    loginResult.user.id,
    account.user.id
  );


  // 3. Search and filter accommodations.

  const params = new URLSearchParams({
    location: "Kyoto",
    checkIn: bookingInput.checkIn,
    checkOut: bookingInput.checkOut,
    guests: "2",
    minPrice: "100",
    maxPrice: "250"
  });

  const filters = readFilters(params);

  assert.equal(
    validateFilters(filters, today),
    null
  );

  let bookings: Booking[] = [];

  const results = filterAccommodations(
    accommodations,
    filters,
    getOccupiedPeriods(bookings, [])
  );

  assert.equal(results.length, 1);
  assert.equal(results[0].id, 1);


  // 4. Select accommodation and create booking.

  const bookingResult = createBooking(
    bookingInput,
    results[0],
    getOccupiedPeriods(bookings, []),
    today
  );

  if (!bookingResult.success) {
    assert.fail(bookingResult.error);
  }

  const booking = bookingResult.booking;

  bookings = [...bookings, booking];


  // 5. Verify booking confirmation data.

  assert.ok(booking.id);

  assert.equal(booking.status, "confirmed");
  assert.equal(booking.nights, 5);
  assert.equal(booking.totalPrice, 1090);
  assert.equal(booking.accommodationId, 1);


  // 6. Verify booking history data.

  const savedBooking = bookings.find(
    item => item.id === booking.id
  );

  assert.ok(savedBooking);

  assert.equal(
    savedBooking.email,
    loginResult.user.email
  );


  // 7. Verify updated availability.

  const unavailableResults = filterAccommodations(
    accommodations,
    filters,
    getOccupiedPeriods(bookings, [])
  );

  assert.equal(unavailableResults.length, 0);


  // 8. Prevent overlapping bookings.

  const duplicateBooking = createBooking(
    bookingInput,
    accommodations[0],
    getOccupiedPeriods(bookings, []),
    today
  );

  assert.equal(duplicateBooking.success, false);


  // 9. Cancel the booking.

  const cancellationResult = cancelBooking(
    bookings,
    booking.id
  );

  if (!cancellationResult.success) {
    assert.fail(cancellationResult.error);
  }

  bookings = bookings.map(item =>
    item.id === booking.id
      ? cancellationResult.booking
      : item
  );

  assert.equal(bookings.length, 1);
  assert.equal(bookings[0].status, "cancelled");


  // 10. Verify restored availability.

  const restoredResults = filterAccommodations(
    accommodations,
    filters,
    getOccupiedPeriods(bookings, [])
  );

  assert.equal(restoredResults.length, 1);
  assert.equal(restoredResults[0].id, 1);


  // 11. Book the accommodation again.

  const newBookingResult = createBooking(
    bookingInput,
    restoredResults[0],
    getOccupiedPeriods(bookings, []),
    today
  );

  if (!newBookingResult.success) {
    assert.fail(newBookingResult.error);
  }

  bookings = [
    ...bookings,
    newBookingResult.booking
  ];

  assert.equal(bookings.length, 2);

  assert.equal(bookings[0].status, "cancelled");
  assert.equal(bookings[1].status, "confirmed");

  assert.notEqual(
    bookings[0].id,
    bookings[1].id
  );
});


// --------------------------------------------------
// Invalid search journey
// --------------------------------------------------

test("user cannot continue with invalid search dates", () => {

  const filters = readFilters(
    new URLSearchParams({
      location: "Kyoto",
      checkIn: "2027-06-20",
      checkOut: "2027-06-15",
      guests: "2"
    })
  );

  assert.ok(
    validateFilters(filters, today)
  );
});


// --------------------------------------------------
// Invalid booking journey
// --------------------------------------------------

test("user cannot book accommodation above guest capacity", () => {

  const result = createBooking(
    {
      ...bookingInput,
      guests: 5
    },
    accommodations[0],
    [],
    today
  );

  assert.equal(result.success, false);
});


// --------------------------------------------------
// Empty search results
// --------------------------------------------------

test("user receives no results for an unknown destination", () => {

  const filters = readFilters(
    new URLSearchParams({
      location: "Unknown destination"
    })
  );

  assert.equal(
    validateFilters(filters, today),
    null
  );

  const results = filterAccommodations(
    accommodations,
    filters,
    []
  );

  assert.equal(results.length, 0);
});


// --------------------------------------------------
// Invalid authentication journey
// --------------------------------------------------

test("registered user cannot sign in with an incorrect password", async () => {

  const result = await registerAccount(
    registration,
    []
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  const loginResult = await authenticateAccount(
    {
      email: registration.email,
      password: "IncorrectPassword"
    },
    [result.account]
  );

  assert.equal(loginResult.success, false);
});


// --------------------------------------------------
// Repeated cancellation
// --------------------------------------------------

test("user cannot cancel the same booking twice", () => {

  const result = createBooking(
    bookingInput,
    accommodations[0],
    [],
    today
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  const cancellation = cancelBooking(
    [result.booking],
    result.booking.id
  );

  if (!cancellation.success) {
    assert.fail(cancellation.error);
  }

  const repeatedCancellation = cancelBooking(
    [cancellation.booking],
    result.booking.id
  );

  assert.equal(
    repeatedCancellation.success,
    false
  );
});
