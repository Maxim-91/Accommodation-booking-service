import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import type { ReactNode } from "react";
import type { Accommodation } from "./data.ts";

import {
  accommodationApi,
  getApiErrorMessage
} from "./api.ts";

interface AccommodationContextValue {
  accommodations: Accommodation[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

const AccommodationContext =
  createContext<AccommodationContextValue | null>(
    null
  );

export function AccommodationProvider({
  children
}: {
  children: ReactNode;
}) {
  const [accommodations, setAccommodations] =
    useState<Accommodation[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  async function reload() {
    setLoading(true);
    setError(null);

    try {
      setAccommodations(
        await accommodationApi.getAll()
      );
    } catch (error) {
      setError(getApiErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void reload();
  }, []);

  return (
    <AccommodationContext.Provider
      value={{
        accommodations,
        loading,
        error,
        reload
      }}
    >
      {children}
    </AccommodationContext.Provider>
  );
}

export function useAccommodations() {
  const context =
    useContext(AccommodationContext);

  if (!context) {
    throw new Error(
      "AccommodationProvider is missing."
    );
  }

  return context;
}
