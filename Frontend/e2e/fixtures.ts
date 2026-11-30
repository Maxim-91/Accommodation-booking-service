import {
  expect,
  type APIRequestContext,
  type Page
} from "@playwright/test";

import { randomUUID } from "node:crypto";

export interface TestCredentials {
  full_name: string;
  email: string;
  password: string;
}

export interface TestUser extends TestCredentials {
  token: string;
}

export interface TestAccommodation {
  id: number;
  title: string;
  location: string;
  price_per_night: string | number;
  max_guests: number;
}

export interface TestBooking {
  id: number;
  user_id: number;
  accommodation_id: number;
  check_in: string;
  check_out: string;
  guests: number;
  status: string;
}

export function futureDate(days: number): string {
  const date = new Date();

  date.setDate(date.getDate() + days);

  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function newUser(): TestCredentials {
  return {
    full_name: "E2E Test User",
    email: `e2e-${randomUUID()}@example.com`,
    password: "E2eTestPassword123!"
  };
}

export function authHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`
  };
}

export async function assertE2EEnvironment(
  request: APIRequestContext
): Promise<void> {
  const response = await request.get(
    "http://127.0.0.1:8000/health/e2e"
  );

  expect(response.status()).toBe(200);

  expect(await response.json()).toEqual({
    status: "ok",
    environment: "e2e",
    database: "accommodation_e2e_test"
  });
}

export async function createUser(
  request: APIRequestContext
): Promise<TestUser> {
  await assertE2EEnvironment(request);

  const user = newUser();

  const registration = await request.post(
    "/api/auth/register",
    {
      data: user
    }
  );

  expect(registration.status()).toBe(201);

  const login = await request.post(
    "/api/auth/login",
    {
      data: {
        email: user.email,
        password: user.password
      }
    }
  );

  expect(login.status()).toBe(200);

  const result = await login.json();

  expect(result.access_token).toBeTruthy();

  return {
    ...user,
    token: result.access_token
  };
}

export async function createAccommodation(
  request: APIRequestContext
): Promise<TestAccommodation> {
  const owner = await createUser(request);

  const uniqueId = randomUUID();

  const response = await request.post(
    "/api/accommodations/",
    {
      headers: authHeaders(owner.token),

      data: {
        title: `E2E Apartment ${uniqueId}`,
        description: "Synthetic accommodation for E2E tests.",
        location: `E2E Helsinki ${uniqueId}`,
        price_per_night: 100,
        max_guests: 2,
        amenity_ids: [],
        is_active: true
      }
    }
  );

  expect(response.status()).toBe(201);

  return await response.json();
}

export async function registerThroughUI(
  page: Page,
  user: TestCredentials
): Promise<void> {
  await page.goto("/register");

  await page.getByLabel("Full name", {
    exact: true
  }).fill(user.full_name);

  await page.getByLabel("Email address", {
    exact: true
  }).fill(user.email);

  await page.getByLabel("Password", {
    exact: true
  }).fill(user.password);

  await page.getByLabel("Confirm password", {
    exact: true
  }).fill(user.password);

  await page.getByRole("button", {
    name: "Create account",
    exact: true
  }).click();

  await expect(
    page.getByRole("button", {
      name: "Sign out",
      exact: true
    })
  ).toBeVisible();
}

export async function loginThroughUI(
  page: Page,
  user: Pick<TestCredentials, "email" | "password">
): Promise<void> {
  await page.getByLabel("Email address", {
    exact: true
  }).fill(user.email);

  await page.getByLabel("Password", {
    exact: true
  }).fill(user.password);

  await page.getByRole("button", {
    name: "Sign in",
    exact: true
  }).click();

  await expect(
    page.getByRole("button", {
      name: "Sign out",
      exact: true
    })
  ).toBeVisible();
}

export async function searchThroughUI(
  page: Page,
  location: string,
  checkIn: string,
  checkOut: string,
  guests = "2"
): Promise<void> {
  const form = page.getByRole("form", {
    name: "Search accommodations"
  });

  await form.getByLabel("Destination")
    .fill(location);

  await form.getByLabel("Check-in")
    .fill(checkIn);

  await form.getByLabel("Check-out")
    .fill(checkOut);

  await form.getByLabel("Guests")
    .selectOption(guests);

  await form.getByRole("button", {
    name: "Search",
    exact: true
  }).click();

  await expect(page).toHaveURL(
    /\/accommodations\?/
  );
}

export function accommodationLink(
  page: Page,
  accommodation: TestAccommodation
) {
  return page.getByRole("link", {
    name: `View details for ${accommodation.title}`,
    exact: true
  });
}

export function bookingCard(
  page: Page,
  bookingId: number
) {
  return page.getByRole("article").filter({
    has: page.getByText(
      `Booking #${bookingId}`,
      { exact: true }
    )
  });
}
