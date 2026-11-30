import { test, expect } from "@playwright/test";

import {
  assertE2EEnvironment,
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
  "accommodation loading recovers after server error",
  async ({ page, request }) => {
    const accommodation =
      await createAccommodation(request);

    const pattern = "**/api/accommodations/**";

    await page.route(pattern, async route => {
      await route.fulfill({
        status: 503,
        contentType: "application/json",

        body: JSON.stringify({
          detail: "Service temporarily unavailable."
        })
      });
    });

    await page.goto(
      `/accommodations/${accommodation.id}`
    );

    await expect(
      page.getByRole("heading", {
        name: "Unable to load accommodations",
        exact: true
      })
    ).toBeVisible();

    await expect(
      page.getByRole("alert")
    ).toBeVisible();

    await page.unroute(pattern);

    await page.getByRole("button", {
      name: "Try again",
      exact: true
    }).click();

    await expect(
      page.getByRole("heading", {
        name: accommodation.title,
        exact: true
      })
    ).toBeVisible();
  }
);

test(
  "accommodation loading recovers after network failure",
  async ({ page, request }) => {
    const accommodation =
      await createAccommodation(request);

    const pattern = "**/api/accommodations/**";

    await page.route(pattern, route =>
      route.abort("failed")
    );

    await page.goto(
      `/accommodations/${accommodation.id}`
    );

    await expect(
      page.getByRole("alert")
    ).toContainText(
      "Unable to connect to the server."
    );

    await page.unroute(pattern);

    await page.getByRole("button", {
      name: "Try again",
      exact: true
    }).click();

    await expect(
      page.getByRole("heading", {
        name: accommodation.title,
        exact: true
      })
    ).toBeVisible();
  }
);

test(
  "incorrect password does not authenticate a user",
  async ({ page, request }) => {
    const user = await createUser(request);

    await page.goto("/login");

    await page.getByLabel("Email address", {
      exact: true
    }).fill(user.email);

    await page.getByLabel("Password", {
      exact: true
    }).fill("IncorrectPassword123!");

    await page.getByRole("button", {
      name: "Sign in",
      exact: true
    }).click();

    await expect(
      page.getByRole("alert")
    ).toBeVisible();

    await expect(page).toHaveURL(/\/login$/);

    await expect(
      page.getByRole("button", {
        name: "Sign out",
        exact: true
      })
    ).toHaveCount(0);

    await loginThroughUI(page, user);
  }
);

test(
  "protected booking history requires authentication",
  async ({ page, request }) => {
    const user = await createUser(request);

    await page.goto("/my-bookings");

    await expect(page).toHaveURL(/\/login$/);

    await loginThroughUI(page, user);

    await expect(page).toHaveURL(/\/my-bookings$/);

    await expect(
      page.getByRole("heading", {
        name: "No bookings found",
        exact: true
      })
    ).toBeVisible();

    await page.getByRole("button", {
      name: "Sign out",
      exact: true
    }).click();

    await expect(page).toHaveURL(/\/login$/);
  }
);

test(
  "mobile users can search and open accommodation details",
  async ({ page, request }) => {
    const accommodation =
      await createAccommodation(request);

    await page.setViewportSize({
      width: 390,
      height: 844
    });

    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        name: "Find your next stay",
        exact: true
      })
    ).toBeVisible();

    await searchThroughUI(
      page,
      accommodation.location,
      futureDate(30),
      futureDate(33)
    );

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

    await expect(
      page.getByRole("link", {
        name: "Book now",
        exact: true
      })
    ).toBeVisible();
  }
);

test(
  "unknown accommodation displays a not-found page",
  async ({ page }) => {
    await page.goto(
      "/accommodations/999999999"
    );

    await expect(
      page.getByRole("heading", {
        name: "Page or accommodation not found",
        exact: true
      })
    ).toBeVisible();
  }
);
