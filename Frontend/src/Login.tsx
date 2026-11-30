import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { PasswordField } from "./PasswordField";
import { validateLogin } from "./auth";
import type { LoginInput } from "./auth";


// --------------------------------------------------
// Login page
// --------------------------------------------------

export function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const requestedPath = location.state?.from;

  const returnPath =
    typeof requestedPath === "string" &&
    requestedPath.startsWith("/") &&
    !requestedPath.startsWith("//") &&
    !requestedPath.includes("\\")
      ? requestedPath
      : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);


  // Handle login form submission.

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    setError("");

    const input: LoginInput = {
      email,
      password
    };

    const validationError =
      validateLogin(input);

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      const result = await login(input);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setPassword("");
      navigate(returnPath, { replace: true });

    } finally {
      setSubmitting(false);
    }
  }


  // Signed-in users do not need the login form.

  if (isAuthenticated) {
    return <Navigate to={returnPath} replace />;
  }


  return (
    <div className="auth-page">

      <section
        className="panel auth-panel"
        aria-labelledby="login-heading"
      >

        <Link
          className="auth-brand"
          to="/"
        >
          ▣ StayBooking
        </Link>

        <h1 id="login-heading">
          Welcome back
        </h1>

        <p className="auth-intro">
          Sign in to your StayBooking account.
        </p>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
          noValidate
          aria-busy={submitting}
        >

          {/* Email */}

          <div className="auth-field">

            <label htmlFor="login-email">
              Email address
            </label>

            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="username"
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
            id="login-password"
            name="password"
            label="Password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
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
              ? "Signing in..."
              : "Sign in"}
          </button>

        </form>


        {/* Registration navigation */}

        <div className="auth-switch">

          <p>
            Don't have an account?
          </p>

          <Link
            className="button button-secondary"
            to="/register"
          >
            Create account
          </Link>

        </div>


        {/* Demonstration notice */}

        <p className="notice">
          This is an educational booking service.
          Please use fictional personal information only.
        </p>

      </section>

    </div>
  );
}
