import type { ApiBooking } from "./api.ts";

export type ServerBookingStatus =
  | "pending"
  | "confirmed"
  | "cancelled";

export interface ServerBooking {
  id: string;
  userId: number;
  accommodationId: number;
  checkIn: string;
  checkOut: string;
  guests: number;
  status: ServerBookingStatus;
  createdAt: string;
}

export type ServerBookingResult =
  | {
      success: true;
      booking: ServerBooking;
    }
  | {
      success: false;
      error: string;
    };

export function mapServerBooking(
  item: ApiBooking
): ServerBooking {
  if (
    item.status !== "pending" &&
    item.status !== "confirmed" &&
    item.status !== "cancelled"
  ) {
    throw new Error(
      "Unknown booking status."
    );
  }

  return {
    id: String(item.id),
    userId: item.user_id,
    accommodationId: item.accommodation_id,
    checkIn: item.check_in,
    checkOut: item.check_out,
    guests: item.guests,
    status: item.status,
    createdAt: item.created_at
  };
}
