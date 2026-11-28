import type { Accommodation } from "./data.ts";

import {
  todayLocal,
  validateFilters
} from "./filters.ts";

import {
  isAccommodationAvailable,
  occupiedPeriods
} from "./availability.ts";

import type {
  OccupiedPeriod
} from "./availability.ts";


// --------------------------------------------------
// Booking types
// --------------------------------------------------

export type BookingStatus =
  | "confirmed"
  | "cancelled";

export interface BookingInput {
  accommodationId: number;
  checkIn: string;
  checkOut: string;
  guests: number;
  firstName: string;
  lastName: string;
  email: string;
  specialRequests: string;
}

export interface Booking extends BookingInput {
  id: string;
  accommodationTitle: string;
  accommodationLocation: string;
  accommodationImage: string;
  pricePerNight: number;
  nights: number;
  totalPrice: number;
  status: BookingStatus;
  createdAt: string;
}

export type BookingResult =
  | {
      success: true;
      booking: Booking;
    }
  | {
      success: false;
      error: string;
    };

export type CancellationResult =
  | {
      success: true;
      booking: Booking;
    }
  | {
      success: false;
      error: string;
    };

// --------------------------------------------------
// Calculate number of nights
// --------------------------------------------------

export function calculateNights(
  checkIn: string,
  checkOut: string
): number {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(checkIn) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)
  ) {
    return 0;
  }

  const start = new Date(
    checkIn + "T00:00:00Z"
  );

  const end = new Date(
    checkOut + "T00:00:00Z"
  );

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    return 0;
  }

  if (
    start.toISOString().slice(0, 10) !== checkIn ||
    end.toISOString().slice(0, 10) !== checkOut
  ) {
    return 0;
  }

  const millisecondsPerDay =
    24 * 60 * 60 * 1000;

  const nights =
    (end.getTime() - start.getTime()) /
    millisecondsPerDay;

  return Math.max(0, nights);
}


// --------------------------------------------------
// Calculate total price
// --------------------------------------------------

export function calculateTotalPrice(
  pricePerNight: number,
  nights: number
): number {
  if (
    !Number.isFinite(pricePerNight) ||
    pricePerNight < 0 ||
    !Number.isInteger(nights) ||
    nights <= 0
  ) {
    return 0;
  }

  const cents = Math.round(
    pricePerNight * 100
  );

  return (cents * nights) / 100;
}


// --------------------------------------------------
// Combine sample and user-created bookings
// --------------------------------------------------

export function getOccupiedPeriods(
  bookings: Booking[],
  samplePeriods: OccupiedPeriod[] = occupiedPeriods
): OccupiedPeriod[] {
  const confirmedBookings = bookings
    .filter(booking =>
      booking.status === "confirmed"
    )
    .map(booking => ({
      accommodationId: booking.accommodationId,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut
    }));

  return [
    ...samplePeriods,
    ...confirmedBookings
  ];
}


// --------------------------------------------------
// Booking validation
// --------------------------------------------------

export function validateBooking(
  input: BookingInput,
  accommodation: Accommodation | undefined,
  periods: OccupiedPeriod[],
  today: string = todayLocal()
): string | null {
  if (
    !accommodation ||
    !accommodation.is_active ||
    accommodation.id !== input.accommodationId
  ) {
    return "This accommodation is not available.";
  }

  if (!input.checkIn || !input.checkOut) {
    return "Please select check-in and check-out dates.";
  }

  const dateAndGuestError = validateFilters(
    {
      location: "",
      checkIn: input.checkIn,
      checkOut: input.checkOut,
      guests: input.guests,
      minPrice: null,
      maxPrice: null
    },
    today
  );

  if (dateAndGuestError) {
    return dateAndGuestError;
  }

  if (input.guests > accommodation.max_guests) {
    return `This accommodation allows a maximum of ${accommodation.max_guests} guests.`;
  }

  if (
    !Number.isFinite(accommodation.price_per_night) ||
    accommodation.price_per_night < 0
  ) {
    return "The accommodation price is invalid.";
  }

  if (
    !input.firstName.trim() ||
    !input.lastName.trim()
  ) {
    return "Please enter your first and last name.";
  }

  if (
    input.firstName.trim().length > 80 ||
    input.lastName.trim().length > 80
  ) {
    return "Guest names cannot exceed 80 characters.";
  }

  const emailPattern =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (
    input.email.trim().length > 254 ||
    !emailPattern.test(input.email.trim())
  ) {
    return "Please enter a valid email address.";
  }

  if (input.specialRequests.length > 500) {
    return "Special requests cannot exceed 500 characters.";
  }

  if (
    !isAccommodationAvailable(
      accommodation.id,
      input.checkIn,
      input.checkOut,
      periods
    )
  ) {
    return "This accommodation is not available for the selected dates.";
  }

  return null;
}


// --------------------------------------------------
// Create a booking
// --------------------------------------------------

export function createBooking(
  input: BookingInput,
  accommodation: Accommodation | undefined,
  periods: OccupiedPeriod[],
  today: string = todayLocal()
): BookingResult {
  const error = validateBooking(
    input,
    accommodation,
    periods,
    today
  );

  if (error || !accommodation) {
    return {
      success: false,
      error: error || "Accommodation not found."
    };
  }

  const nights = calculateNights(
    input.checkIn,
    input.checkOut
  );

  const totalPrice = calculateTotalPrice(
    accommodation.price_per_night,
    nights
  );

  const booking: Booking = {
    ...input,

    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email: input.email.trim(),
    specialRequests: input.specialRequests.trim(),

    id: crypto.randomUUID(),

    accommodationTitle: accommodation.title,
    accommodationLocation: accommodation.location,
    accommodationImage: accommodation.images[0] || "",

    pricePerNight: accommodation.price_per_night,
    nights,
    totalPrice,

    status: "confirmed",

    createdAt: new Date().toISOString()
  };

  return {
    success: true,
    booking
  };
}


// --------------------------------------------------
// Cancel a booking
// --------------------------------------------------

export function cancelBooking(
  bookings: Booking[],
  bookingId: string
): CancellationResult {
  const booking = bookings.find(
    item => item.id === bookingId
  );

  if (!booking) {
    return {
      success: false,
      error: "Booking not found."
    };
  }

  if (booking.status === "cancelled") {
    return {
      success: false,
      error: "This booking has already been cancelled."
    };
  }

  const cancelledBooking: Booking = {
    ...booking,
    status: "cancelled"
  };

  return {
    success: true,
    booking: cancelledBooking
  };
}
