import test from "node:test";
import assert from "node:assert/strict";

import type {
  Accommodation
} from "./data.ts";

import {
  readFilters,
  validateFilters,
  filterAccommodations
} from "./filters.ts";

import {
  isAccommodationAvailable
} from "./availability.ts";

import type {
  OccupiedPeriod
} from "./availability.ts";

const base: Accommodation = {
  id: 1,
  title: "Sample accommodation",
  location: "Kyoto, Japan",
  description: "Sample description",
  price_per_night: 100,
  max_guests: 2,
  is_active: true,
  amenities: [],
  images: [],
  rating: 9,
  review_count: 1
};

const properties: Accommodation[] = [
  {
    ...base,
    id: 1,
    title: "Kyoto Villa",
    price_per_night: 218,
    max_guests: 4
  },
  {
    ...base,
    id: 2,
    title: "Kyoto Suite",
    price_per_night: 145,
    max_guests: 2
  },
  {
    ...base,
    id: 3,
    title: "Kyoto Ryokan",
    price_per_night: 180,
    max_guests: 3
  },
  {
    ...base,
    id: 4,
    title: "Barcelona Apartment",
    location: "Barcelona, Spain",
    price_per_night: 125,
    max_guests: 4
  },
  {
    ...base,
    id: 5,
    is_active: false
  }
];

const periods: OccupiedPeriod[] = [
  {
    accommodationId: 1,
    checkIn: "2027-06-10",
    checkOut: "2027-06-15"
  }
];

const today = "2027-01-01";

function search(query = "") {
  const filters = readFilters(
    new URLSearchParams(query)
  );

  return filterAccommodations(
    properties,
    filters,
    periods
  ).map(item => item.id);
}

function validate(query: string) {
  return validateFilters(
    readFilters(new URLSearchParams(query)),
    today
  );
}

// Location filtering

test("returns all active properties without filters", () => {
  assert.deepEqual(
    search(),
    [1, 2, 3, 4]
  );
});

test("filters properties by location", () => {
  assert.deepEqual(
    search("location=Kyoto"),
    [1, 2, 3]
  );
});

test("location search ignores case and whitespace", () => {
  assert.deepEqual(
    search("location=%20kYoTo%20"),
    [1, 2, 3]
  );
});

test("supports partial location matches", () => {
  assert.deepEqual(
    search("location=Barce"),
    [4]
  );
});

test("returns no results for unknown location", () => {
  assert.deepEqual(
    search("location=Helsinki"),
    []
  );
});

// Price filtering

test("filters by minimum price", () => {
  assert.deepEqual(
    search("minPrice=180"),
    [1, 3]
  );
});

test("filters by maximum price", () => {
  assert.deepEqual(
    search("maxPrice=145"),
    [2, 4]
  );
});

test("includes price range boundaries", () => {
  assert.deepEqual(
    search("minPrice=145&maxPrice=180"),
    [2, 3]
  );
});

test("returns no results outside price range", () => {
  assert.deepEqual(
    search("minPrice=300&maxPrice=500"),
    []
  );
});

// Guest filtering

test("filters by guest capacity", () => {
  assert.deepEqual(
    search("guests=3"),
    [1, 3, 4]
  );
});

// Availability filtering

test("excludes occupied accommodations", () => {
  assert.deepEqual(
    search(
      "location=Kyoto" +
      "&checkIn=2027-06-10" +
      "&checkOut=2027-06-15"
    ),
    [2, 3]
  );
});

test("allows check-in on previous checkout date", () => {
  assert.equal(
    isAccommodationAvailable(
      1,
      "2027-06-15",
      "2027-06-18",
      periods
    ),
    true
  );
});

test("allows checkout on next check-in date", () => {
  assert.equal(
    isAccommodationAvailable(
      1,
      "2027-06-07",
      "2027-06-10",
      periods
    ),
    true
  );
});

test("rejects partially overlapping dates", () => {
  assert.equal(
    isAccommodationAvailable(
      1,
      "2027-06-08",
      "2027-06-12",
      periods
    ),
    false
  );
});

test("rejects a stay containing an existing booking", () => {
  assert.equal(
    isAccommodationAvailable(
      1,
      "2027-06-08",
      "2027-06-18",
      periods
    ),
    false
  );
});

test("other accommodation bookings do not affect availability", () => {
  assert.equal(
    isAccommodationAvailable(
      2,
      "2027-06-10",
      "2027-06-15",
      periods
    ),
    true
  );
});

// Combined filtering

test("combines location, price and guest filters", () => {
  assert.deepEqual(
    search(
      "location=Kyoto" +
      "&maxPrice=200" +
      "&guests=3"
    ),
    [3]
  );
});

test("combines all search filters", () => {
  assert.deepEqual(
    search(
      "location=Kyoto" +
      "&minPrice=100" +
      "&maxPrice=200" +
      "&guests=3" +
      "&checkIn=2027-06-10" +
      "&checkOut=2027-06-15"
    ),
    [3]
  );
});

// Validation

test("rejects checkout before check-in", () => {
  assert.ok(
    validate(
      "checkIn=2027-06-15" +
      "&checkOut=2027-06-10"
    )
  );
});

test("rejects same-day checkout", () => {
  assert.ok(
    validate(
      "checkIn=2027-06-10" +
      "&checkOut=2027-06-10"
    )
  );
});

test("rejects incomplete date ranges", () => {
  assert.ok(
    validate("checkIn=2027-06-10")
  );
});

test("rejects past dates", () => {
  assert.ok(
    validate(
      "checkIn=2026-06-10" +
      "&checkOut=2026-06-15"
    )
  );
});

test("rejects invalid calendar dates", () => {
  assert.ok(
    validate(
      "checkIn=2027-02-30" +
      "&checkOut=2027-03-05"
    )
  );
});

test("rejects minimum price above maximum price", () => {
  assert.ok(
    validate("minPrice=200&maxPrice=100")
  );
});

test("rejects negative prices", () => {
  assert.ok(
    validate("minPrice=-10")
  );
});

test("rejects non-numeric prices", () => {
  assert.ok(
    validate("maxPrice=abc")
  );
});

test("rejects invalid guest capacity", () => {
  assert.ok(validate("guests=0"));
  assert.ok(validate("guests=-1"));
  assert.ok(validate("guests=2.5"));
});

test("accepts valid search criteria", () => {
  assert.equal(
    validate(
      "location=Kyoto" +
      "&minPrice=100" +
      "&maxPrice=200" +
      "&guests=2" +
      "&checkIn=2027-06-10" +
      "&checkOut=2027-06-15"
    ),
    null
  );
});

// URL parameters

test("reads search criteria from URL", () => {
  const filters = readFilters(
    new URLSearchParams(
      "location=Kyoto&guests=2" +
      "&minPrice=100&maxPrice=200"
    )
  );

  assert.equal(filters.location, "Kyoto");
  assert.equal(filters.guests, 2);
  assert.equal(filters.minPrice, 100);
  assert.equal(filters.maxPrice, 200);
});

test("handles empty search parameters", () => {
  assert.deepEqual(
    readFilters(new URLSearchParams()),
    {
      location: "",
      checkIn: "",
      checkOut: "",
      guests: null,
      minPrice: null,
      maxPrice: null
    }
  );
});

test("preserves zero as a valid price boundary", () => {
  const filters = readFilters(
    new URLSearchParams("maxPrice=0")
  );

  assert.equal(filters.maxPrice, 0);
  assert.equal(validateFilters(filters, today), null);
});
