import { createContext, useContext, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  normalizeEmail,
  validateRegistration,
  validateLogin,
  type AuthUser,
  type AuthResult,
  type RegistrationInput,
  type LoginInput,
} from "./auth";
import { authApi, getApiErrorMessage } from "./api";

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  register: (input: RegistrationInput) => Promise<AuthResult>;
  login: (input: LoginInput) => Promise<AuthResult>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const busyRef = useRef(false);

  async function authenticate(input: LoginInput): Promise<AuthResult> {
    const response = await authApi.login({
      email: normalizeEmail(input.email),
      password: input.password,
    });
    const profile = await authApi.getCurrentUser(response.access_token);
    const authenticatedUser: AuthUser = {
      id: String(profile.id),
      full_name: profile.full_name,
      email: profile.email,
    };

    setToken(response.access_token);
    setUser(authenticatedUser);
    return { success: true, user: authenticatedUser };
  }

  async function runAuth(
    validate: () => string | null,
    action: () => Promise<AuthResult>,
  ): Promise<AuthResult> {
    const validationError = validate();
    if (validationError) return { success: false, error: validationError };
    if (busyRef.current) {
      return { success: false, error: "Another authentication request is in progress." };
    }

    busyRef.current = true;
    try {
      return await action();
    } catch (error) {
      return { success: false, error: getApiErrorMessage(error) };
    } finally {
      busyRef.current = false;
    }
  }

  const login = (input: LoginInput) =>
    runAuth(() => validateLogin(input), () => authenticate(input));

  const register = (input: RegistrationInput) =>
    runAuth(
      () => validateRegistration(input),
      async () => {
        await authApi.register({
          full_name: input.full_name.trim(),
          email: normalizeEmail(input.email),
          password: input.password,
        });
        try {
          return await authenticate({ email: input.email, password: input.password });
        } catch {
          return { success: false, error: "Your account was created. Please sign in manually." };
        }
      },
    );

  function logout() {
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, token, isAuthenticated: user !== null && token !== null, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
