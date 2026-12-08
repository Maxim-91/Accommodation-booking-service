import { test, expect } from "@playwright/test";

import {
  assertE2EEnvironment,
  createAccommodation,
  accommodationLink,
  bookingCard,
  futureDate,
  loginThroughUI,
  registerThroughUI,
  newUser,
  searchThroughUI,
  type TestBooking
} from "./fixtures";

test(
  "guest can complete the accommodation booking journey",
  async ({ page, request }) => {
    await assertE2EEnvironment(request);

    const accommodation =
      await createAccommodation(request);

    const user = newUser();

    const checkIn = futureDate(30);
    const checkOut = futureDate(33);

    await test.step(
      "Register a new guest",
      async () => {
        await registerThroughUI(page, user);

        await page.getByRole("button", {
          name: "Sign out",
          exact: true
        }).click();
      }
    );

    await test.step(
      "Search for accommodation",
      async () => {
        await page.goto("/");

        await searchThroughUI(
          page,
          accommodation.location,
          checkIn,
          checkOut
        );

        await expect(
          accommodationLink(page, accommodation)
        ).toBeVisible();
      }
    );

    await test.step(
      "Open accommodation details",
      async () => {
        await accommodationLink(
          page,
          accommodation
        ).click();

        await expect(
          page.getByRole("heading", {
            name: accommodation.title,
            exact: true
          })
        ).toBeVisible();

        const url = new URL(page.url());

        expect(
          url.searchParams.get("checkIn")
        ).toBe(checkIn);

        expect(
          url.searchParams.get("checkOut")
        ).toBe(checkOut);

        expect(
          url.searchParams.get("guests")
        ).toBe("2");
      }
    );

    await test.step(
      "Protect booking route and restore it after login",
      async () => {
        await page.getByRole("link", {
          name: "Book now",
          exact: true
        }).click();

        await expect(page).toHaveURL(/\/login$/);

        await loginThroughUI(page, user);

        await expect(page).toHaveURL(
          new RegExp(
            `/accommodations/${accommodation.id}/book\\?`
          )
        );

        await expect(
          page.getByRole("heading", {
            name: "Complete your booking",
            exact: true
          })
        ).toBeVisible();

        await expect(
          page.getByLabel("Check-in", {
            exact: true
          })
        ).toHaveValue(checkIn);

        await expect(
          page.getByLabel("Check-out", {
            exact: true
          })
        ).toHaveValue(checkOut);

        await expect(
          page.getByLabel("Guests", {
            exact: true
          })
        ).toHaveValue("2");
      }
    );

    const booking = await test.step(
      "Review estimated total and create booking",
      async (): Promise<TestBooking> => {
        await expect(
          page.getByText(
            "Available for your selected dates.",
            { exact: true }
          )
        ).toBeVisible();

        const summary = page.getByRole(
          "complementary"
        ).filter({
          has: page.getByRole("heading", {
            name: "Booking summary",
            exact: true
          })
        });

        await expect(
          summary.getByText("Nights", {
            exact: true
          })
        ).toBeVisible();

        await expect(
          summary
            .locator("dl > div")
            .filter({
              has: page.getByText("Nights", {
                exact: true
              })
            })
            .locator("dd")
        ).toHaveText("3");

        await expect(
          summary.getByText("€300.00", {
            exact: true
          })
        ).toBeVisible();

        const submit = page.getByRole("button", {
          name: "Confirm booking",
          exact: true
        });

        await expect(submit).toBeDisabled();

        await page.getByRole("checkbox", {
          name: "I acknowledge the booking information.",
          exact: true
        }).check();

        await expect(submit).toBeEnabled();

        const responsePromise =
          page.waitForResponse(response =>
            new URL(response.url()).pathname ===
              "/api/bookings/" &&
            response.request().method() === "POST"
          );

        await submit.click();

        const response = await responsePromise;

        expect(response.status()).toBe(201);

        const result: TestBooking = await response.json();

        expect(result.accommodation_id).toBe(accommodation.id);
        expect(result.check_in).toBe(checkIn);
        expect(result.check_out).toBe(checkOut);
        expect(result.guests).toBe(2);
        expect(result.status).toBe("confirmed");

        await expect(page).toHaveURL(new RegExp(`/booking-confirmation/${result.id}$`));

        await expect(
          page.locator(".booking-reference")
            .getByText("Booking reference", {
              exact: true
            })
        ).toBeVisible();

        await expect(
          page.locator(".booking-reference")
            .getByText(`#${result.id}`, {
              exact: true
            })
        ).toBeVisible();

        await expect(
          page.getByRole("heading", {
            name: "Booking confirmed",
            exact: true
          })
        ).toBeVisible();

        await expect(
          page.getByText("Booking status: confirmed", {
            exact: true
          })
        ).toBeVisible();

        return result;
      }
    );

    await test.step(
      "Verify booking persistence after reload",
      async () => {
        await page.reload();

        await expect(page).toHaveURL(/\/login$/);

        await loginThroughUI(page, user);

        await expect(page).toHaveURL(
          new RegExp(
            `/booking-confirmation/${booking.id}$`
          )
        );

        await expect(
          page.locator(".booking-reference")
            .getByText("Booking reference", {
              exact: true
            })
        ).toBeVisible();

        await expect(
          page.locator(".booking-reference")
            .getByText(`#${booking.id}`, {
              exact: true
            })
        ).toBeVisible();

        await expect(
          page.getByText("Booking status: confirmed", {
            exact: true
          })
        ).toBeVisible();
      }
    );

    await test.step(
      "Verify booking history and cancellation",
      async () => {
        await page.getByRole("link", {
          name: "View my bookings",
          exact: true
        }).click();

        const card = bookingCard(
          page,
          booking.id
        );

        await expect(card).toBeVisible();

        await expect(
          card.getByText(
            `Status: ${booking.status}`,
            { exact: true }
          )
        ).toBeVisible();

        const cancel = card.getByRole("button", {
          name: "Cancel booking",
          exact: true
        });

        page.once("dialog", dialog =>
          dialog.dismiss()
        );

        await cancel.click();

        await expect(cancel).toBeVisible();

        page.once("dialog", dialog =>
          dialog.accept()
        );

        const cancellationPromise =
          page.waitForResponse(response =>
            new URL(response.url()).pathname ===
              `/api/bookings/${booking.id}` &&
            response.request().method() === "DELETE"
          );

        await cancel.click();

        const response = await cancellationPromise;

        expect(response.status()).toBe(200);

        await expect(
          card.getByText("Status: cancelled", {
            exact: true
          })
        ).toBeVisible();

        await expect(cancel).toHaveCount(0);

        await page.getByRole("button", {
          name: "Cancelled",
          exact: true
        }).click();

        await expect(card).toBeVisible();
      }
    );

    await test.step(
      "Verify restored accommodation availability",
      async () => {
        await page.goto("/");

        await searchThroughUI(
          page,
          accommodation.location,
          checkIn,
          checkOut
        );

        await expect(
          accommodationLink(page, accommodation)
        ).toBeVisible();
      }
    );
  }
);
