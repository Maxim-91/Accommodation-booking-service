import { test, expect } from "@playwright/test";

import {
  assertE2EEnvironment,
  createAccommodation,
  accommodationLink,
  futureDate,
  searchThroughUI
} from "./fixtures";

test(
  "E2E environment connects frontend, backend and PostgreSQL",
  async ({ page, request }) => {
    await assertE2EEnvironment(request);

    const accommodation =
      await createAccommodation(request);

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

    await expect(
      accommodationLink(page, accommodation)
    ).toBeVisible();
  }
);
