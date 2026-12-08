import type { Accommodation } from "./data.ts";

export interface ApiUser {
  id: number;
  full_name: string;
  email: string;
  created_at: string;
}

export interface ApiLoginResponse {
  access_token: string;
  token_type: string;
}

export interface ApiAccommodation {
  id: number;
  owner_id: number;
  title: string;
  description: string | null;
  location: string;
  price_per_night: string | number;
  max_guests: number;
  images?: string[];
  amenities: {
    id: number;
    name: string;
  }[];
  is_active: boolean;
  created_at: string;
}

export interface ApiBooking {
  id: number;
  user_id: number;
  accommodation_id: number;
  check_in: string;
  check_out: string;
  guests: number;
  status: string;
  created_at: string;
}

export interface ApiBookingInput {
  accommodation_id: number;
  check_in: string;
  check_out: string;
  guests: number;
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);

    this.name = "ApiError";
    this.status = status;
  }
}

export function getApiErrorMessage(
  error: unknown
): string {
  return error instanceof Error
    ? error.message
    : "An unexpected error occurred.";
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string
): Promise<T> {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set(
      "Authorization",
      `Bearer ${token}`
    );
  }

  let response: Response;

  try {
    response = await fetch(path, {
      ...options,
      headers
    });
  } catch {
    throw new ApiError(
      0,
      "Unable to connect to the server."
    );
  }

  if (!response.ok) {
    const payload = await response.json()
      .catch(() => null);

    let message =
      `Request failed (${response.status}).`;

    if (response.status >= 500) {
      message =
        "Server unavailable. Please try again later.";
    } else if (typeof payload?.detail === "string") {
      message = payload.detail;
    } else if (Array.isArray(payload?.detail)) {
      message = payload.detail
        .map((item: { msg?: string }) =>
          item.msg || "Invalid input."
        )
        .join(" ");
    }

    throw new ApiError(response.status, message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return await response.json() as T;
}

export function mapAccommodation(
  item: ApiAccommodation
): Accommodation {
  return {
    id: item.id,
    title: item.title,
    description: item.description ?? "",
    location: item.location,
    price_per_night: Number(item.price_per_night),
    max_guests: item.max_guests,
    amenities: item.amenities ?? [],
    is_active: item.is_active,
    images: item.images ?? [],
    rating: 0,
    review_count: 0
  };
}

export interface AvailabilityQuery {
  checkIn?: string;
  checkOut?: string;
  guests?: number;
}


export const accommodationApi = {
  async getAll(
    query: AvailabilityQuery = {}
  ): Promise<Accommodation[]> {
    const params = new URLSearchParams();

    if (query.checkIn) {
      params.set("check_in", query.checkIn);
    }

    if (query.checkOut) {
      params.set("check_out", query.checkOut);
    }

    if (query.guests !== undefined) {
      params.set(
        "guests",
        String(query.guests)
      );
    }

    const search = params.toString();

    const path = search
      ? `/api/accommodations/?${search}`
      : "/api/accommodations/";

    const items =
      await apiRequest<ApiAccommodation[]>(path);

    return items
      .filter(item => item.is_active)
      .map(mapAccommodation);
  },

  async getById(
    id: number
  ): Promise<Accommodation> {
    const item =
      await apiRequest<ApiAccommodation>(
        `/api/accommodations/${id}`
      );

    return mapAccommodation(item);
  }
};

export const authApi = {
  register(input: {
    full_name: string;
    email: string;
    password: string;
  }) {
    return apiRequest<ApiUser>(
      "/api/auth/register",
      {
        method: "POST",
        body: JSON.stringify(input)
      }
    );
  },

  login(input: {
    email: string;
    password: string;
  }) {
    return apiRequest<ApiLoginResponse>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify(input)
      }
    );
  },

  getCurrentUser(token: string) {
    return apiRequest<ApiUser>(
      "/api/auth/me",
      {},
      token
    );
  }
};

export const bookingApi = {
  getAll(token: string) {
    return apiRequest<ApiBooking[]>(
      "/api/bookings/",
      {},
      token
    );
  },

  create(
    input: ApiBookingInput,
    token: string
  ) {
    return apiRequest<ApiBooking>(
      "/api/bookings/",
      {
        method: "POST",
        body: JSON.stringify(input)
      },
      token
    );
  },

  cancel(id: number, token: string) {
    return apiRequest<ApiBooking>(
      `/api/bookings/${id}`,
      {
        method: "DELETE"
      },
      token
    );
  }
};
