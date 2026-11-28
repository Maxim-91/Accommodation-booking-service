// ==========================================
// Issue #26 — Authentication models and logic
// ==========================================

export interface AuthUser {
  id: string;
  full_name: string;
  email: string;
}

export interface RegistrationInput {
  full_name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface DemoAccount {
  user: AuthUser;
  salt: string;
  passwordHash: string;
}

export type AuthResult =
  | {
      success: true;
      user: AuthUser;
    }
  | {
      success: false;
      error: string;
    };

export type RegistrationResult =
  | {
      success: true;
      account: DemoAccount;
    }
  | {
      success: false;
      error: string;
    };


// --------------------------------------------------
// Email normalization
// --------------------------------------------------

export function normalizeEmail(
  email: string
): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(
  email: string
): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    normalizeEmail(email)
  );
}


// --------------------------------------------------
// Registration validation
// --------------------------------------------------

export function validateRegistration(
  input: RegistrationInput
): string | null {
  const fullName = input.full_name.trim();

  if (!fullName) {
    return "Please enter your full name.";
  }

  if (fullName.length > 150) {
    return "Full name must not exceed 150 characters.";
  }

  if (!isValidEmail(input.email)) {
    return "Please enter a valid email address.";
  }

  if (input.password.length < 8) {
    return "Password must contain at least 8 characters.";
  }

  if (input.password.length > 128) {
    return "Password must not exceed 128 characters.";
  }

  if (input.password !== input.confirmPassword) {
    return "Passwords do not match.";
  }

  return null;
}


// --------------------------------------------------
// Login validation
// --------------------------------------------------

export function validateLogin(
  input: LoginInput
): string | null {
  if (!isValidEmail(input.email)) {
    return "Please enter a valid email address.";
  }

  if (!input.password) {
    return "Please enter your password.";
  }

  if (input.password.length > 128) {
    return "Password must not exceed 128 characters.";
  }

  return null;
}


// --------------------------------------------------
// Demo password handling
//
// This is not production authentication.
// Real password verification belongs to Backend.
// --------------------------------------------------

async function hashPassword(
  password: string,
  salt: string
): Promise<string> {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: 600000,
      hash: "SHA-256"
    },
    key,
    256
  );

  return Array.from(new Uint8Array(bits))
    .map(byte =>
      byte.toString(16).padStart(2, "0")
    )
    .join("");
}


// --------------------------------------------------
// Register a temporary demonstration account
// --------------------------------------------------

export async function registerAccount(
  input: RegistrationInput,
  accounts: readonly DemoAccount[]
): Promise<RegistrationResult> {
  const error = validateRegistration(input);

  if (error) {
    return {
      success: false,
      error
    };
  }

  const email = normalizeEmail(input.email);

  const exists = accounts.some(
    account => account.user.email === email
  );

  if (exists) {
    return {
      success: false,
      error: "An account with this email already exists."
    };
  }

  const salt = crypto.randomUUID();

  const passwordHash = await hashPassword(
    input.password,
    salt
  );

  return {
    success: true,
    account: {
      user: {
        id: crypto.randomUUID(),
        full_name: input.full_name.trim(),
        email
      },
      salt,
      passwordHash
    }
  };
}


// --------------------------------------------------
// Authenticate a demonstration account
// --------------------------------------------------

export async function authenticateAccount(
  input: LoginInput,
  accounts: readonly DemoAccount[]
): Promise<AuthResult> {
  const error = validateLogin(input);

  if (error) {
    return {
      success: false,
      error
    };
  }

  const email = normalizeEmail(input.email);

  const account = accounts.find(
    item => item.user.email === email
  );

  if (!account) {
    return {
      success: false,
      error: "Invalid email or password."
    };
  }

  const passwordHash = await hashPassword(
    input.password,
    account.salt
  );

  if (passwordHash !== account.passwordHash) {
    return {
      success: false,
      error: "Invalid email or password."
    };
  }

  return {
    success: true,
    user: account.user
  };
}
