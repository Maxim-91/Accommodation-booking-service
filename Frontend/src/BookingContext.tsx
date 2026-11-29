import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState
} from "react";

import type { ReactNode } from "react";

import { useAuth } from "./AuthContext";

import {
  ApiError,
  bookingApi,
  getApiErrorMessage
} from "./api";

import type {
  ApiBookingInput
} from "./api";

import {
  mapServerBooking
} from "./serverBooking";

import type {
  ServerBooking,
  ServerBookingResult
} from "./serverBooking";

interface BookingContextValue {
  bookings: ServerBooking[];
  loading: boolean;
  error: string | null;

  reload: () => Promise<void>;

  addBooking: (
    input: ApiBookingInput
  ) => Promise<ServerBookingResult>;

  getBooking: (
    id: string
  ) => ServerBooking | undefined;

  cancelBooking: (
    id: string
  ) => Promise<ServerBookingResult>;
}

const BookingContext =
  createContext<BookingContextValue | undefined>(
    undefined
  );

export function BookingProvider({
  children
}: {
  children: ReactNode;
}) {
  const { token, logout } = useAuth();

  const [bookings, setBookings] =
    useState<ServerBooking[]>([]);

  const [loadedToken, setLoadedToken] =
    useState<string | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const tokenRef = useRef(token);
  tokenRef.current = token;

  const revisionRef = useRef(0);

  function handleError(
    error: unknown,
    requestToken: string
  ): string {
    if (
      error instanceof ApiError &&
      error.status === 401 &&
      tokenRef.current === requestToken
    ) {
      logout();

      return "Your session has expired. Please sign in again.";
    }

    return getApiErrorMessage(error);
  }

  async function reload() {
    const requestToken = token;

    const revision = ++revisionRef.current;

    if (!requestToken) {
      setBookings([]);
      setLoadedToken(null);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response =
        await bookingApi.getAll(requestToken);

      if (
        tokenRef.current === requestToken &&
        revisionRef.current === revision
      ) {
        setBookings(
          response.map(mapServerBooking)
        );

        setLoadedToken(requestToken);
      }
    } catch (error) {
      if (
        tokenRef.current === requestToken &&
        revisionRef.current === revision
      ) {
        setError(
          handleError(error, requestToken)
        );
      }
    } finally {
      if (
        tokenRef.current === requestToken &&
        revisionRef.current === revision
      ) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    setBookings([]);
    setLoadedToken(null);
    setError(null);

    void reload();

    return () => {
      revisionRef.current++;
    };
  }, [token]);

  async function addBooking(
    input: ApiBookingInput
  ): Promise<ServerBookingResult> {
    const requestToken = token;

    if (!requestToken) {
      return {
        success: false,
        error: "Please sign in first."
      };
    }

    try {
      const response =
        await bookingApi.create(
          input,
          requestToken
        );

      const booking =
        mapServerBooking(response);

      if (
        tokenRef.current !== requestToken
      ) {
        return {
          success: false,
          error: "Your session has changed."
        };
      }

      revisionRef.current++;

      setBookings(previous => [
        booking,
        ...previous.filter(
          item => item.id !== booking.id
        )
      ]);

      setLoadedToken(requestToken);
      setLoading(false);

      return {
        success: true,
        booking
      };
    } catch (error) {
      return {
        success: false,
        error: handleError(
          error,
          requestToken
        )
      };
    }
  }

  async function cancelBooking(
    id: string
  ): Promise<ServerBookingResult> {
    const requestToken = token;

    if (!requestToken) {
      return {
        success: false,
        error: "Please sign in first."
      };
    }

    try {
      const response =
        await bookingApi.cancel(
          Number(id),
          requestToken
        );

      const booking =
        mapServerBooking(response);

      if (
        tokenRef.current !== requestToken
      ) {
        return {
          success: false,
          error: "Your session has changed."
        };
      }

      revisionRef.current++;

      setBookings(previous =>
        previous.map(item =>
          item.id === booking.id
            ? booking
            : item
        )
      );

      setLoading(false);

      return {
        success: true,
        booking
      };
    } catch (error) {
      return {
        success: false,
        error: handleError(
          error,
          requestToken
        )
      };
    }
  }

  const visibleBookings =
    token && loadedToken === token
      ? bookings
      : [];

  function getBooking(id: string) {
    return visibleBookings.find(
      booking => booking.id === id
    );
  }

  return (
    <BookingContext.Provider
      value={{
        bookings: visibleBookings,
        loading:
          loading ||
          Boolean(
            token &&
            loadedToken !== token &&
            !error
          ),
        error,
        reload,
        addBooking,
        getBooking,
        cancelBooking
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  const context = useContext(BookingContext);

  if (!context) {
    throw new Error(
      "useBookings must be used inside BookingProvider."
    );
  }

  return context;
}
