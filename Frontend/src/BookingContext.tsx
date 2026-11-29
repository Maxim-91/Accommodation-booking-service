import { createContext, useContext, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useAccommodations } from "./AccommodationContext";
import {
  createBooking,
  getOccupiedPeriods,
  cancelBooking as cancelBookingRecord,
} from "./booking";
import type {
  Booking,
  BookingInput,
  BookingResult,
  CancellationResult,
} from "./booking";
import type { OccupiedPeriod } from "./availability";

// --------------------------------------------------
// Context interface
// --------------------------------------------------

interface BookingContextValue {
  bookings: Booking[];
  periods: OccupiedPeriod[];
  addBooking: (input: BookingInput) => BookingResult;
  getBooking: (id: string) => Booking | undefined;
  cancelBooking: (id: string) => CancellationResult;
}

// --------------------------------------------------
// Create context
// --------------------------------------------------

const BookingContext = createContext<BookingContextValue | undefined>(
  undefined
);

// --------------------------------------------------
// Booking provider
// --------------------------------------------------

export function BookingProvider({ children }: { children: ReactNode }) {
  const { accommodations } = useAccommodations();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const bookingsRef = useRef<Booking[]>([]);
  const periods = getOccupiedPeriods(bookings);

  // Create a new booking.
  function addBooking(input: BookingInput): BookingResult {
    const accommodation = accommodations.find(
      (item) => item.id === input.accommodationId
    );
    const currentPeriods = getOccupiedPeriods(bookingsRef.current);
    const result = createBooking(input, accommodation, currentPeriods);

    if (!result.success) {
      return result;
    }

    const nextBookings = [...bookingsRef.current, result.booking];
    bookingsRef.current = nextBookings;
    setBookings(nextBookings);

    return result;
  }

  // Find a booking by ID.
  function getBooking(id: string): Booking | undefined {
    return bookings.find((booking) => booking.id === id);
  }

  // Cancel an existing booking.
  function cancelBooking(id: string): CancellationResult {
    const result = cancelBookingRecord(bookingsRef.current, id);

    if (!result.success) {
      return result;
    }

    const nextBookings = bookingsRef.current.map((booking) =>
      booking.id === id ? result.booking : booking
    );

    bookingsRef.current = nextBookings;
    setBookings(nextBookings);

    return result;
  }

  return (
    <BookingContext.Provider
      value={{
        bookings,
        periods,
        addBooking,
        getBooking,
        cancelBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

// --------------------------------------------------
// Custom booking hook
// --------------------------------------------------

export function useBookings() {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error("useBookings must be used inside BookingProvider.");
  }

  return context;
}
