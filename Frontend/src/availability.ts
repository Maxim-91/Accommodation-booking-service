export interface OccupiedPeriod {
  accommodationId: number;
  checkIn: string;
  checkOut: string;
}

// Demonstration booking periods introduced in Issue #23.
// Combined with confirmed bookings through BookingContext
// since Issue #24.
// Backend availability will be integrated in Issue #31.

export const occupiedPeriods: OccupiedPeriod[] = [
  {
    accommodationId: 1,
    checkIn: "2027-06-10",
    checkOut: "2027-06-15"
  },
  {
    accommodationId: 2,
    checkIn: "2027-06-20",
    checkOut: "2027-06-25"
  },
  {
    accommodationId: 3,
    checkIn: "2027-07-01",
    checkOut: "2027-07-07"
  },
  {
    accommodationId: 4,
    checkIn: "2027-06-12",
    checkOut: "2027-06-18"
  },
  {
    accommodationId: 5,
    checkIn: "2027-07-10",
    checkOut: "2027-07-15"
  },
  {
    accommodationId: 6,
    checkIn: "2027-08-01",
    checkOut: "2027-08-10"
  }
];

export function isAccommodationAvailable(
  accommodationId: number,
  checkIn: string,
  checkOut: string,
  periods: OccupiedPeriod[] = occupiedPeriods
): boolean {
  if (!checkIn && !checkOut) {
    return true;
  }

  if (!checkIn || !checkOut || checkIn >= checkOut) {
    return false;
  }

  return !periods.some(period =>
    period.accommodationId === accommodationId &&
    checkIn < period.checkOut &&
    checkOut > period.checkIn
  );
}
