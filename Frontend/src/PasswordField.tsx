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
}

export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  autoComplete,
  hint,
  disabled = false
}: PasswordFieldProps) {
  const [visible, setVisible] =
    useState(false);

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
          aria-describedby={
            hint ? `${id}-hint` : undefined
          }
          onChange={event =>
            onChange(event.target.value)
          }
        />

        <button
          type="button"
          className="password-toggle"
          aria-controls={id}
          aria-label={`Show or hide ${label.toLowerCase()}`}
          aria-pressed={visible}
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

    </div>
  );
}
