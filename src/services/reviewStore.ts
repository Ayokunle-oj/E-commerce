// Demo storage for reviews and points, kept in this browser. The backend replaces this file.
import type { Purchase } from "../data/demoOrders";
import type { Review } from "../types/review";

export interface PointsAward {
  id: string; // unique per reason, so nothing is paid twice
  userId: string;
  reviewId: string;
  kind: "review" | "helpedSale";
  points: number;
}

interface Store {
  reviews: Review[];
  helpful: Record<string, string[]>; // review id -> user ids
  purchases: Purchase[];
  awards: PointsAward[];
}

const KEY = "fimba.demo.reviews";

function read(): Store {
  const empty: Store = { reviews: [], helpful: {}, purchases: [], awards: [] };
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...empty, ...(JSON.parse(raw) as Partial<Store>) } : empty;
  } catch {
    return empty;
  }
}

export const store: Store = read();

export function saveStore() {
  try {
    // Picked photos are blob: addresses that die with the tab, so they are not saved
    const reviews = store.reviews.map((r) => ({ ...r, images: [] }));
    window.localStorage.setItem(KEY, JSON.stringify({ ...store, reviews }));
  } catch {
    /* storage unavailable: data lasts until refresh */
  }
}

export function addAward(award: PointsAward) {
  if (!store.awards.some((a) => a.id === award.id)) store.awards.push(award);
}
