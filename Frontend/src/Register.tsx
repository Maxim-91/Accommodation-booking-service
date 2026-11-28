import { useState } from "react";

import type {
  FormEvent
} from "react";

import {
  Link,
  Navigate,
  useNavigate
} from "react-router-dom";

import {
  useAuth
} from "./AuthContext";

import {
  PasswordField
} from "./PasswordField";

import {
  validateRegistration
} from "./auth";

import type {
  RegistrationInput
} from "./auth";


// --------------------------------------------------
// Registration page
// --------------------------------------------------

export function Register() {
  const {
    isAuthenticated,
    register
  } = useAuth();

  const navigate = useNavigate();

  const [fullName, setFullName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [error, setError] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);


  // Handle registration form submission.

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setError("");

    const input: RegistrationInput = {
      full_name: fullName,
      email,
      password,
      confirmPassword
    };

    const validationError =
      validateRegistration(input);

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      const result = await register(input);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setPassword("");
      setConfirmPassword("");

      navigate("/", {
        replace: true
      });

    } finally {
      setSubmitting(false);
    }
  }


  // Signed-in users do not need registration.

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }


  return (
    <div className="auth-page">

      <section
        className="panel auth-panel"
        aria-labelledby="register-heading"
      >

        <Link
          className="auth-brand"
          to="/"
        >
          ▣ StayBooking
        </Link>

        <h1 id="register-heading">
          Create account
        </h1>

        <p className="auth-intro">
          Start your journey with StayBooking.
          Create a demonstration account to explore
          the booking experience.
        </p>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={submitting}
        >

          {/* Full name */}

          <div className="auth-field">

            <label htmlFor="register-name">
              Full name
            </label>

            <input
              id="register-name"
              name="full_name"
              type="text"
              autoComplete="name"
              value={fullName}
              maxLength={150}
              placeholder="Alex Example"
              required
              disabled={submitting}
              onChange={event =>
                setFullName(event.target.value)
              }
            />

          </div>


          {/* Email */}

          <div className="auth-field">

            <label htmlFor="register-email">
              Email address
            </label>

            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              placeholder="alex@example.com"
              required
              disabled={submitting}
              onChange={event =>
                setEmail(event.target.value)
              }
            />

          </div>


          {/* Password */}

          <PasswordField
            id="register-password"
            name="password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="new-password"
            hint="Use between 8 and 128 characters."
            disabled={submitting}
          />


          {/* Password confirmation */}

          <PasswordField
            id="register-confirm-password"
            name="confirmPassword"
            label="Confirm password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
            disabled={submitting}
          />


          {/* Validation feedback */}

          {error && (
            <p
              className="auth-error"
              role="alert"
            >
              {error}
            </p>
          )}


          {/* Submit */}

          <button
            className="auth-submit"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? "Creating account..."
              : "Create account"}
          </button>

        </form>


        {/* Login navigation */}

        <div className="auth-switch">

          <p>
            Already have an account?
          </p>

          <Link
            className="button button-secondary"
            to="/login"
          >
            Sign in
          </Link>

        </div>


        {/* Demonstration notice */}

        <p className="notice auth-notice">
          This is a demonstration service.
          Use fictional personal information and
          a test password. Accounts are stored
          temporarily and cleared when the page
          is refreshed.
        </p>

      </section>

    </div>
  );
}
