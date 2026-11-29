import {
  useEffect,
  useState
} from "react";

import type { Accommodation } from "./data";

import {
  accommodationApi,
  getApiErrorMessage
} from "./api";

export function useAvailableAccommodations(
  checkIn: string,
  checkOut: string,
  guests: number | null,
  enabled: boolean
) {
  const [items, setItems] =
    useState<Accommodation[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [revision, setRevision] =
    useState(0);

  useEffect(() => {
    let active = true;

    if (!enabled) {
      setItems([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    accommodationApi.getAll({
      checkIn: checkIn || undefined,
      checkOut: checkOut || undefined,
      guests: guests ?? undefined
    })
      .then(result => {
        if (active) {
          setItems(result);
        }
      })
      .catch(error => {
        if (active) {
          setItems([]);
          setError(
            getApiErrorMessage(error)
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [
    checkIn,
    checkOut,
    guests,
    enabled,
    revision
  ]);

  async function reload() {
    setRevision(value => value + 1);
  }

  return {
    accommodations: items,
    loading,
    error,
    reload
  };
}
