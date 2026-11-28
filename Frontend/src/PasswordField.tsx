import { useState } from "react";

interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;

  onChange: (value: string) => void;

  autoComplete:
    | "current-password"
    | "new-password";

  hint?: string;
  disabled?: boolean;
  error?: string;
}

export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  autoComplete,
  hint,
  disabled = false,
  error
}: PasswordFieldProps) {
  const [visible, setVisible] =
    useState(false);

  const describedBy = [
    hint ? `${id}-hint` : "",
    error ? `${id}-error` : ""
  ]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="auth-field">

      <label htmlFor={id}>
        {label}
      </label>

      <div className="password-input-wrapper">

        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          maxLength={128}
          required
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          onChange={event =>
            onChange(event.target.value)
          }
        />

        <button
          type="button"
          className="password-toggle"
          aria-controls={id}
          aria-label={
            `${visible ? "Hide" : "Show"} ${label.toLowerCase()}`
          }
          disabled={disabled}
          onClick={() =>
            setVisible(current => !current)
          }
        >
          {visible ? "Hide" : "Show"}
        </button>

      </div>

      {hint && (
        <small
          id={`${id}-hint`}
          className="auth-hint"
        >
          {hint}
        </small>
      )}

      {error && (
        <p
          id={`${id}-error`}
          className="field-error"
          role="alert"
        >
          {error}
        </p>
      )}

    </div>
  );
}
