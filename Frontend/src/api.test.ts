import test from "node:test";
import assert from "node:assert/strict";

import {
  apiRequest,
  ApiError,
  mapAccommodation,
  accommodationApi,
  bookingApi
} from "./api.ts";

import {
  mapServerBooking
} from "./serverBooking.ts";

test("maps accommodation price to a number", () => {
  const result = mapAccommodation({
    id: 1,
    owner_id: 2,
    title: "Test Apartment",
    description: null,
    location: "Helsinki",
    price_per_night: "100.50",
    max_guests: 3,
    amenities: [],
    is_active: true,
    created_at: "2026-01-01"
  });

  assert.equal(
    result.price_per_night,
    100.5
  );

  assert.equal(result.description, "");
  assert.deepEqual(result.images, []);
});


test("preserves accommodation image paths and order", () => {
  const images = [
    "/images/accommodation-01.jpg",
    "/images/accommodation-02.jpg",
    "/images/accommodation-03.jpg"
  ];

  const result = mapAccommodation({
    id: 1,
    owner_id: 2,
    title: "Test Apartment",
    description: "Test description",
    location: "Helsinki",
    price_per_night: "100.00",
    max_guests: 3,
    amenities: [],
    images,
    is_active: true,
    created_at: "2026-01-01"
  });

  assert.deepEqual(result.images, images);
  assert.equal(result.images[0], images[0]);
});

test("preserves pending booking status", () => {
  const result = mapServerBooking({
    id: 15,
    user_id: 2,
    accommodation_id: 1,
    check_in: "2027-06-15",
    check_out: "2027-06-20",
    guests: 2,
    status: "pending",
    created_at: "2026-01-01"
  });

  assert.equal(result.id, "15");
  assert.equal(result.status, "pending");
  assert.equal(result.accommodationId, 1);
});

test("adds authorization header", async t => {
  t.mock.method(
    globalThis,
    "fetch",
    async (_path, options) => {
      const headers =
        new Headers(options.headers);

      assert.equal(
        headers.get("Authorization"),
        "Bearer test-token"
      );

      return Response.json([]);
    }
  );

  await bookingApi.getAll("test-token");
});

test("builds availability query", async t => {
  t.mock.method(
    globalThis,
    "fetch",
    async path => {
      assert.equal(
        path,
        "/api/accommodations/?check_in=2027-06-15&check_out=2027-06-20&guests=2"
      );

      return Response.json([]);
    }
  );

  await accommodationApi.getAll({
    checkIn: "2027-06-15",
    checkOut: "2027-06-20",
    guests: 2
  });
});

for (const status of [
  401,
  404,
  409,
  422,
  500
]) {
  test(`handles HTTP ${status}`, async t => {
    t.mock.method(
      globalThis,
      "fetch",
      async () =>
        Response.json(
          { detail: "Test error" },
          { status }
        )
    );

    await assert.rejects(
      () => apiRequest("/api/test"),
      error =>
        error instanceof ApiError &&
        error.status === status
    );
  });
}

test("handles network errors", async t => {
  t.mock.method(
    globalThis,
    "fetch",
    async () => {
      throw new TypeError(
        "Network unavailable"
      );
    }
  );

  await assert.rejects(
    () => apiRequest("/api/test"),
    error =>
      error instanceof ApiError &&
      error.status === 0
  );
});

test("handles empty 204 response", async t => {
  t.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response(null, {
        status: 204
      })
  );

  const result =
    await apiRequest("/api/test");

  assert.equal(result, undefined);
});
