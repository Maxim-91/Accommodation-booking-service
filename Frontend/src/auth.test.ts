import test from "node:test";

import assert from "node:assert/strict";

import {
  normalizeEmail,
  isValidEmail,
  validateRegistration,
  validateLogin,
  registerAccount,
  authenticateAccount
} from "./auth.ts";

import type {
  RegistrationInput
} from "./auth.ts";


// --------------------------------------------------
// Test data
// --------------------------------------------------

const registration: RegistrationInput = {
  full_name: "Alex Example",
  email: "alex@example.com",
  password: "DemoPass2027!",
  confirmPassword: "DemoPass2027!"
};

const credentials = {
  email: registration.email,
  password: registration.password
};


// --------------------------------------------------
// Email validation
// --------------------------------------------------

test("normalizes email case and whitespace", () => {
  assert.equal(
    normalizeEmail("  ALEX@EXAMPLE.COM  "),
    "alex@example.com"
  );
});


test("accepts a valid email address", () => {
  assert.equal(
    isValidEmail("alex@example.com"),
    true
  );
});


test("rejects an invalid email address", () => {
  assert.equal(
    isValidEmail("invalid-email"),
    false
  );
});


// --------------------------------------------------
// Registration validation
// --------------------------------------------------

test("accepts valid registration data", () => {
  assert.equal(
    validateRegistration(registration),
    null
  );
});


test("rejects an empty full name", () => {
  assert.ok(
    validateRegistration({
      ...registration,
      full_name: "   "
    })
  );
});


test("rejects an excessively long full name", () => {
  assert.ok(
    validateRegistration({
      ...registration,
      full_name: "A".repeat(151)
    })
  );
});


test("rejects an invalid registration email", () => {
  assert.ok(
    validateRegistration({
      ...registration,
      email: "invalid"
    })
  );
});


test("rejects a short password", () => {
  assert.ok(
    validateRegistration({
      ...registration,
      password: "short",
      confirmPassword: "short"
    })
  );
});


test("rejects an excessively long password", () => {
  const password = "A".repeat(129);

  assert.ok(
    validateRegistration({
      ...registration,
      password,
      confirmPassword: password
    })
  );
});


test("rejects mismatched passwords", () => {
  assert.equal(
    validateRegistration({
      ...registration,
      confirmPassword: "DifferentPassword"
    }),
    "Passwords do not match."
  );
});


test("accepts the minimum password length", () => {
  assert.equal(
    validateRegistration({
      ...registration,
      password: "12345678",
      confirmPassword: "12345678"
    }),
    null
  );
});


test("accepts the maximum password length", () => {
  const password = "A".repeat(128);

  assert.equal(
    validateRegistration({
      ...registration,
      password,
      confirmPassword: password
    }),
    null
  );
});


// --------------------------------------------------
// Login validation
// --------------------------------------------------

test("accepts valid login data", () => {
  assert.equal(
    validateLogin(credentials),
    null
  );
});


test("rejects an invalid login email", () => {
  assert.ok(
    validateLogin({
      ...credentials,
      email: "invalid"
    })
  );
});


test("rejects an empty login password", () => {
  assert.ok(
    validateLogin({
      ...credentials,
      password: ""
    })
  );
});


test("rejects an excessively long login password", () => {
  assert.ok(
    validateLogin({
      ...credentials,
      password: "A".repeat(129)
    })
  );
});


// --------------------------------------------------
// Account registration
// --------------------------------------------------

test("creates a demonstration account", async () => {
  const result = await registerAccount(
    registration,
    []
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.equal(
    result.account.user.full_name,
    "Alex Example"
  );

  assert.equal(
    result.account.user.email,
    "alex@example.com"
  );

  assert.ok(result.account.user.id);
});


test("normalizes registered user information", async () => {
  const result = await registerAccount(
    {
      ...registration,
      full_name: "  Alex Example  ",
      email: "  ALEX@EXAMPLE.COM  "
    },
    []
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.equal(
    result.account.user.full_name,
    "Alex Example"
  );

  assert.equal(
    result.account.user.email,
    "alex@example.com"
  );
});


test("does not store a plaintext password", async () => {
  const result = await registerAccount(
    registration,
    []
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.notEqual(
    result.account.passwordHash,
    registration.password
  );

  assert.equal(
    result.account.passwordHash.length,
    64
  );

  assert.equal(
    "password" in result.account,
    false
  );

  assert.equal(
    "password" in result.account.user,
    false
  );
});


test("rejects duplicate email registration", async () => {
  const first = await registerAccount(
    registration,
    []
  );

  if (!first.success) {
    assert.fail(first.error);
  }

  const second = await registerAccount(
    registration,
    [first.account]
  );

  assert.equal(second.success, false);

  if (second.success) {
    assert.fail(
      "Duplicate registration should fail."
    );
  }

  assert.equal(
    second.error,
    "An account with this email already exists."
  );
});


test("rejects duplicate emails with different case", async () => {
  const first = await registerAccount(
    registration,
    []
  );

  if (!first.success) {
    assert.fail(first.error);
  }

  const second = await registerAccount(
    {
      ...registration,
      email: "ALEX@EXAMPLE.COM"
    },
    [first.account]
  );

  assert.equal(second.success, false);
});


test("creates unique account identifiers", async () => {
  const first = await registerAccount(
    registration,
    []
  );

  if (!first.success) {
    assert.fail(first.error);
  }

  const second = await registerAccount(
    {
      ...registration,
      email: "sam@example.com"
    },
    [first.account]
  );

  if (!second.success) {
    assert.fail(second.error);
  }

  assert.notEqual(
    first.account.user.id,
    second.account.user.id
  );

  assert.notEqual(
    first.account.salt,
    second.account.salt
  );
});


test("rejects invalid account registration", async () => {
  const result = await registerAccount(
    {
      ...registration,
      email: "invalid"
    },
    []
  );

  assert.equal(result.success, false);
});


// --------------------------------------------------
// Authentication
// --------------------------------------------------

test("authenticates a registered account", async () => {
  const registered = await registerAccount(
    registration,
    []
  );

  if (!registered.success) {
    assert.fail(registered.error);
  }

  const result = await authenticateAccount(
    credentials,
    [registered.account]
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.deepEqual(
    result.user,
    registered.account.user
  );
});


test("authenticates normalized email addresses", async () => {
  const registered = await registerAccount(
    registration,
    []
  );

  if (!registered.success) {
    assert.fail(registered.error);
  }

  const result = await authenticateAccount(
    {
      ...credentials,
      email: "  ALEX@EXAMPLE.COM  "
    },
    [registered.account]
  );

  assert.equal(result.success, true);
});


test("rejects an incorrect password", async () => {
  const registered = await registerAccount(
    registration,
    []
  );

  if (!registered.success) {
    assert.fail(registered.error);
  }

  const result = await authenticateAccount(
    {
      ...credentials,
      password: "WrongPassword"
    },
    [registered.account]
  );

  assert.equal(result.success, false);

  if (result.success) {
    assert.fail(
      "Incorrect password should be rejected."
    );
  }

  assert.equal(
    result.error,
    "Invalid email or password."
  );
});


test("rejects an unknown account", async () => {
  const result = await authenticateAccount(
    credentials,
    []
  );

  assert.equal(result.success, false);

  if (result.success) {
    assert.fail(
      "Unknown account should be rejected."
    );
  }

  assert.equal(
    result.error,
    "Invalid email or password."
  );
});


test("does not expose credentials after login", async () => {
  const registered = await registerAccount(
    registration,
    []
  );

  if (!registered.success) {
    assert.fail(registered.error);
  }

  const result = await authenticateAccount(
    credentials,
    [registered.account]
  );

  if (!result.success) {
    assert.fail(result.error);
  }

  assert.equal(
    "password" in result.user,
    false
  );

  assert.equal(
    "passwordHash" in result.user,
    false
  );

  assert.equal(
    "salt" in result.user,
    false
  );
});
