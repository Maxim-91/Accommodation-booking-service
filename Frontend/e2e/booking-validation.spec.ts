import { test, expect } from "@playwright/test";

import {
  assertE2EEnvironment,
  authHeaders,
  createAccommodation,
  createUser,
  accommodationLink,
  futureDate,
  loginThroughUI,
  searchThroughUI
} from "./fixtures";

test.beforeEach(async ({ request }) => {
  await assertE2EEnvironment(request);
});

test(
  "invalid search dates are rejected",
  async ({ page }) => {
    await page.goto("/");

    const form = page.getByRole("form", {
      name: "Search accommodations"
    });

    await form.getByLabel("Check-in")
      .fill(futureDate(35));

    await form.getByLabel("Check-out")
      .fill(futureDate(30));

    await form.getByRole("button", {
      name: "Search",
      exact: true
    }).click();

    await expect(
      form.getByRole("alert")
    ).toBeVisible();

    await expect(page).toHaveURL(/\/$/);
  }
);

test(
  "search excludes accommodations with insufficient capacity",
  async ({ page, request }) => {
    const accommodation =
      await createAccommodation(request);

    await page.goto("/");

    await searchThroughUI(
      page,
      accommodation.location,
      futureDate(30),
      futureDate(33),
      "3"
    );

    await expect(
      page.getByRole("heading", {
        name: "No properties found",
        exact: true
      })
    ).toBeVisible();

    await expect(
      accommodationLink(page, accommodation)
    ).toHaveCount(0);
  }
);

test(
  "overlapping bookings are rejected and excluded from search",
  async ({ page, request }) => {
    const accommodation =
      await createAccommodation(request);

    const firstUser = await createUser(request);
    const secondUser = await createUser(request);

    const checkIn = futureDate(30);
    const checkOut = futureDate(33);

    const input = {
      accommodation_id: accommodation.id,
      check_in: checkIn,
      check_out: checkOut,
      guests: 2
    };

    const firstBooking = await request.post(
      "/api/bookings/",
      {
        headers: authHeaders(firstUser.token),
        data: input
      }
    );

    expect(firstBooking.status()).toBe(201);

    const overlappingBooking = await request.post(
      "/api/bookings/",
      {
        headers: authHeaders(secondUser.token),
        data: input
      }
    );

    expect(overlappingBooking.status()).toBe(409);

    await page.goto("/");

    await searchThroughUI(
      page,
      accommodation.location,
      checkIn,
      checkOut
    );

    await expect(
      page.getByRole("heading", {
        name: "No properties found",
        exact: true
      })
    ).toBeVisible();

    await expect(
      accommodationLink(page, accommodation)
    ).toHaveCount(0);

    const adjacentBooking = await request.post(
      "/api/bookings/",
      {
        headers: authHeaders(secondUser.token),

        data: {
          ...input,
          check_in: checkOut,
          check_out: futureDate(36)
        }
      }
    );

    expect(adjacentBooking.status()).toBe(201);

    const params = new URLSearchParams({
      checkIn,
      checkOut,
      guests: "2"
    });

    await page.goto(
      `/accommodations/${accommodation.id}/book?${params}`
    );

    await expect(page).toHaveURL(/\/login$/);

    await loginThroughUI(page, secondUser);

    await expect(
      page.getByText(
        "Unavailable for your selected dates.",
        { exact: true }
      )
    ).toBeVisible();

    await page.getByRole("checkbox", {
      name: "I acknowledge the booking information.",
      exact: true
    }).check();

    await expect(
      page.getByRole("button", {
        name: "Confirm booking",
        exact: true
      })
    ).toBeDisabled();
  }
);

test(
  "invalid and unauthorized booking requests are rejected",
  async ({ request }) => {
    const accommodation =
      await createAccommodation(request);

    const user = await createUser(request);

    const input = {
      accommodation_id: accommodation.id,
      check_in: futureDate(30),
      check_out: futureDate(33),
      guests: 2
    };

    const unauthorized = await request.post(
      "/api/bookings/",
      { data: input }
    );

    expect(unauthorized.status()).toBe(401);

    const invalidToken = await request.post(
      "/api/bookings/",
      {
        headers: authHeaders("invalid-token"),
        data: input
      }
    );

    expect(invalidToken.status()).toBe(401);

    const invalidCases = [
      {
        data: {
          ...input,
          check_in: futureDate(-1),
          check_out: futureDate(2)
        },
        status: 409
      },
      {
        data: {
          ...input,
          guests: 3
        },
        status: 409
      },
      {
        data: {
          ...input,
          guests: 0
        },
        status: 422
      },
      {
        data: {
          ...input,
          check_out: input.check_in
        },
        status: 422
      }
    ];

    for (const invalidCase of invalidCases) {
      const response = await request.post(
        "/api/bookings/",
        {
          headers: authHeaders(user.token),
          data: invalidCase.data
        }
      );

      expect(response.status())
        .toBe(invalidCase.status);
    }

    const bookings = await request.get(
      "/api/bookings/",
      {
        headers: authHeaders(user.token)
      }
    );

    expect(bookings.status()).toBe(200);

    expect(await bookings.json()).toEqual([]);
  }
);

test(
  "users cannot access or cancel another user's booking",
  async ({ page, request }) => {
    const accommodation =
      await createAccommodation(request);

    const guest = await createUser(request);
    const stranger = await createUser(request);

    const response = await request.post(
      "/api/bookings/",
      {
        headers: authHeaders(guest.token),

        data: {
          accommodation_id: accommodation.id,
          check_in: futureDate(30),
          check_out: futureDate(33),
          guests: 2
        }
      }
    );

    expect(response.status()).toBe(201);

    const booking = await response.json();

    const strangerBookings = await request.get(
      "/api/bookings/",
      {
        headers: authHeaders(stranger.token)
      }
    );

    expect(strangerBookings.status()).toBe(200);

    expect(await strangerBookings.json())
      .toEqual([]);

    const forbiddenCancellation =
      await request.delete(
        `/api/bookings/${booking.id}`,
        {
          headers: authHeaders(stranger.token)
        }
      );

    expect(
      forbiddenCancellation.status()
    ).toBe(404);

    await page.goto(
      `/booking-confirmation/${booking.id}`
    );

    await expect(page).toHaveURL(/\/login$/);

    await loginThroughUI(page, stranger);

    await expect(
      page.getByRole("heading", {
        name: "Booking not found",
        exact: true
      })
    ).toBeVisible();

    const guestBookings = await request.get(
      "/api/bookings/",
      {
        headers: authHeaders(guest.token)
      }
    );

    expect(guestBookings.status()).toBe(200);

    expect(await guestBookings.json()).toEqual([
      expect.objectContaining({
        id: booking.id,
        status: booking.status
      })
    ]);
  }
);

test(
  "cancelled booking cannot be cancelled twice",
  async ({ request }) => {
    const accommodation =
      await createAccommodation(request);

    const user = await createUser(request);

    const response = await request.post(
      "/api/bookings/",
      {
        headers: authHeaders(user.token),

        data: {
          accommodation_id: accommodation.id,
          check_in: futureDate(30),
          check_out: futureDate(33),
          guests: 2
        }
      }
    );

    expect(response.status()).toBe(201);

    const booking = await response.json();

    const firstCancellation =
      await request.delete(
        `/api/bookings/${booking.id}`,
        {
          headers: authHeaders(user.token)
        }
      );

    expect(firstCancellation.status()).toBe(200);

    expect(
      (await firstCancellation.json()).status
    ).toBe("cancelled");

    const secondCancellation =
      await request.delete(
        `/api/bookings/${booking.id}`,
        {
          headers: authHeaders(user.token)
        }
      );

    expect(secondCancellation.status()).toBe(409);
  }
);
