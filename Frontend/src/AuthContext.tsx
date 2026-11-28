import {
  createContext,
  useContext,
  useRef,
  useState
} from "react";

import type {
  ReactNode
} from "react";

import {
  registerAccount,
  authenticateAccount
} from "./auth";

import type {
  AuthUser,
  AuthResult,
  DemoAccount,
  RegistrationInput,
  LoginInput
} from "./auth";


// --------------------------------------------------
// Context interface
// --------------------------------------------------

interface AuthContextValue {
  user: AuthUser | null;

  isAuthenticated: boolean;

  register: (
    input: RegistrationInput
  ) => Promise<AuthResult>;

  login: (
    input: LoginInput
  ) => Promise<AuthResult>;

  logout: () => void;
}


// --------------------------------------------------
// Create context
// --------------------------------------------------

const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined
  );


// --------------------------------------------------
// Authentication provider
// --------------------------------------------------

export function AuthProvider({
  children
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  const accountsRef =
    useRef<DemoAccount[]>([]);

  const busyRef = useRef(false);


  // Register a new demonstration user.

  async function register(
    input: RegistrationInput
  ): Promise<AuthResult> {
    if (busyRef.current) {
      return {
        success: false,
        error: "Another authentication request is in progress."
      };
    }

    busyRef.current = true;

    try {
      const result = await registerAccount(
        input,
        accountsRef.current
      );

      if (!result.success) {
        return result;
      }

      accountsRef.current = [
        ...accountsRef.current,
        result.account
      ];

      setUser(result.account.user);

      return {
        success: true,
        user: result.account.user
      };

    } catch {
      return {
        success: false,
        error: "Unable to create your account. Please try again."
      };

    } finally {
      busyRef.current = false;
    }
  }


  // Sign in to an existing demonstration account.

  async function login(
    input: LoginInput
  ): Promise<AuthResult> {
    if (busyRef.current) {
      return {
        success: false,
        error: "Another authentication request is in progress."
      };
    }

    busyRef.current = true;

    try {
      const result = await authenticateAccount(
        input,
        accountsRef.current
      );

      if (!result.success) {
        return result;
      }

      setUser(result.user);

      return result;

    } catch {
      return {
        success: false,
        error: "Unable to sign in. Please try again."
      };

    } finally {
      busyRef.current = false;
    }
  }


  // Sign out from the current account.

  function logout() {
    setUser(null);
  }


  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        register,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


// --------------------------------------------------
// Custom authentication hook
// --------------------------------------------------

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}
