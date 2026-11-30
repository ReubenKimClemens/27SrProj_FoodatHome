// Dates as "YYYY-MM-DD" in the phone's local time, the format our date inputs use.

export function toDateString(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// new Date("2026-11-30") would read it as UTC and can land on the day before
export function parseDateString(value: string): Date | null {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  // Dates like 2026-02-31 roll over into the next month, so treat them as invalid
  return toDateString(date) === value ? date : null;
}

// The receipt server sends MM/DD/YYYY; the app uses YYYY-MM-DD everywhere
export function fromUsDateString(value: string): string {
  const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return "";
  const date = `${match[3]}-${match[1].padStart(2, "0")}-${match[2].padStart(2, "0")}`;
  return parseDateString(date) ? date : "";
}
