import axios from "axios";

/**
 * Central API service — single axios instance.
 * Base URL comes from env (NEXT_PUBLIC_API_URL), defaults to same-origin /api.
 */
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err?.response?.data?.error ||
      (err?.code === "ERR_NETWORK" ? "Network error — please check your connection." : "Something went wrong. Please try again.");
    return Promise.reject(Object.assign(err, { friendlyMessage: message }));
  }
);

/* ── shared types ─────────────────────────────────────── */
export type User = {
  id: number; name: string; email: string; phone: string | null;
  role: "user" | "admin" | string; avatar: string | null; country: string | null; createdAt: string;
};

export type ItineraryDay = { day: number; title: string; description: string };

export type Tour = {
  id: number; destinationId: number; title: string; description: string;
  price: number; durationDays: number; category: string; image: string;
  gallery: string[]; availableSeats: number; rating: number; reviewsCount: number;
  hotel: string | null; transportation: string | null; guide: string | null;
  includes: string[]; notIncluded: string[]; itinerary: ItineraryDay[];
  featured: boolean; createdAt: string;
  destinationName: string; country: string;
};

export type Destination = {
  id: number; name: string; country: string; description: string; image: string;
  rating: number; toursCount: number; startingPrice: number; createdAt: string;
};

export type Booking = {
  id: number; bookingNumber: string; userId: number; tourId: number;
  travelDate: string; people: number; totalPrice: number; status: string;
  name: string; email: string; phone: string; country: string;
  specialRequests: string; createdAt: string;
  tour?: { id: number; title: string; image: string; durationDays: number } | null;
  userName?: string;
};

export type Review = {
  id: number; userId: number; tourId: number; rating: number; comment: string;
  createdAt: string; userName: string; tourTitle?: string;
};

export const CATEGORIES = ["adventure", "family", "honeymoon", "luxury", "budget"] as const;
export const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled"] as const;

export const fmtMoney = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export const fmtDate = (d: string | Date) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
