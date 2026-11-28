import type { Accommodation } from "./data.ts";

import {
  isAccommodationAvailable,
  occupiedPeriods
} from "./availability.ts";

import type {
  OccupiedPeriod
} from "./availability.ts";

export interface AccommodationFilters {
  location: string;
  checkIn: string;
  checkOut: string;
  guests: number | null;
  minPrice: number | null;
  maxPrice: number | null;
}

function optionalNumber(
  value: string | null
): number | null {
  if (value === null || value.trim() === "") {
    return null;
  }

  return Number(value);
}

export function todayLocal(): string {
  const date = new Date();

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(
    value + "T00:00:00Z"
  );

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export function readFilters(
  params: URLSearchParams
): AccommodationFilters {
  return {
    location: (
      params.get("location") || ""
    ).trim(),

    checkIn: params.get("checkIn") || "",

    checkOut: params.get("checkOut") || "",

    guests: optionalNumber(
      params.get("guests")
    ),

    minPrice: optionalNumber(
      params.get("minPrice")
    ),

    maxPrice: optionalNumber(
      params.get("maxPrice")
    )
  };
}

export function validateFilters(
  filters: AccommodationFilters,
  today: string = todayLocal()
): string | null {
  const {
    checkIn,
    checkOut,
    guests,
    minPrice,
    maxPrice
  } = filters;

  if (
    Boolean(checkIn) !== Boolean(checkOut)
  ) {
    return "Please select both check-in and check-out dates.";
  }

  if (checkIn && checkOut) {
    if (
      !isValidDate(checkIn) ||
      !isValidDate(checkOut)
    ) {
      return "Please enter valid dates.";
    }

    if (checkIn < today) {
      return "Check-in cannot be in the past.";
    }

    if (checkOut <= checkIn) {
      return "Check-out must be after check-in.";
    }
  }

  if (
    guests !== null &&
    (
      !Number.isInteger(guests) ||
      guests < 1
    )
  ) {
    return "Please enter a valid number of guests.";
  }

  for (const price of [minPrice, maxPrice]) {
    if (
      price !== null &&
      (
        !Number.isFinite(price) ||
        price < 0
      )
    ) {
      return "Prices must be valid non-negative numbers.";
    }
  }

  if (
    minPrice !== null &&
    maxPrice !== null &&
    minPrice > maxPrice
  ) {
    return "Minimum price cannot exceed maximum price.";
  }

  return null;
}

export function filterAccommodations(
  items: Accommodation[],
  filters: AccommodationFilters,
  periods: OccupiedPeriod[] = occupiedPeriods
): Accommodation[] {
  const location = filters.location
    .trim()
    .toLowerCase();

  return items.filter(accommodation => {
    if (!accommodation.is_active) {
      return false;
    }

    if (
      location &&
      !accommodation.location
        .toLowerCase()
        .includes(location)
    ) {
      return false;
    }

    if (
      filters.minPrice !== null &&
      accommodation.price_per_night <
        filters.minPrice
    ) {
      return false;
    }

    if (
      filters.maxPrice !== null &&
      accommodation.price_per_night >
        filters.maxPrice
    ) {
      return false;
    }

    if (
      filters.guests !== null &&
      accommodation.max_guests <
        filters.guests
    ) {
      return false;
    }

    if (
      !isAccommodationAvailable(
        accommodation.id,
        filters.checkIn,
        filters.checkOut,
        periods
      )
    ) {
      return false;
    }

    return true;
  });
}
