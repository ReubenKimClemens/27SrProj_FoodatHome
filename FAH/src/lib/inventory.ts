import { parseDateString } from "@/lib/dates";
import type { Storage } from "@/lib/foodData";

export type InventoryItem = {
  id: string;
  itemName: string;
  quantity: number;
  unit: string;
  category: string;
  price: number;
  note: string;
  createdAt: string;
  // YYYY-MM-DD. Left out on new items so the database picks one from the category.
  expiresOn?: string;
  // Filled in by the database from the category. Missing means "Other".
  storage?: Storage;
};

const DAY_MS = 1000 * 3600 * 24;

// Whole calendar days from today to the date (negative once it's past)
export function daysUntil(dateString: string): number | null {
  const date = parseDateString(dateString);
  if (!date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((date.getTime() - today.getTime()) / DAY_MS);
}

// Items this close to their date get the yellow warning badge
export const EXPIRING_SOON_DAYS = 7;

export type Expiry = { label: string; status: "expired" | "soon" | "ok" };

export function expiryOf(item: InventoryItem): Expiry | null {
  const days = item.expiresOn ? daysUntil(item.expiresOn) : null;
  if (days === null) return null;
  if (days < 0) return { label: "Expired", status: "expired" };
  if (days === 0) return { label: "Today", status: "soon" };
  if (days <= EXPIRING_SOON_DAYS) return { label: days === 1 ? "1 day" : `${days} days`, status: "soon" };
  if (days < 30) return { label: `${days} days`, status: "ok" };
  const months = Math.floor(days / 30);
  return { label: months === 1 ? "1 month" : `${months} months`, status: "ok" };
}

// "Fridge · 12 ct"
export function amountText(item: InventoryItem): string {
  const quantity = Number(item.quantity.toFixed(2));
  const amount = item.unit ? `${quantity} ${item.unit}` : `${quantity} ct`;
  return item.storage ? `${item.storage} · ${amount}` : amount;
}

// Section heading for the "Newest/Oldest added" sorts
export function addedGroup(createdAt: string): string {
  const added = new Date(createdAt);
  added.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((today.getTime() - added.getTime()) / DAY_MS);
  if (days <= 0) return "Added today";
  if (days < 7) return "Added this week";
  if (days < 31) return "Added this month";
  return "Added earlier";
}
