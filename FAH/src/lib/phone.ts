// Formats as the user types: "215" -> "(215", "2155550134" -> "(215) 555-0134"
export function formatUsPhone(input: string): string {
  const digits = input.replace(/\D/g, "").slice(0, 10);
  if (digits.length <= 3) return digits.length ? `(${digits}` : "";
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

// The number the code was sent to, passed from Log in to the code screen.
// Kept in memory instead of the URL so the number never shows up in the address bar.
let pendingPhone: string | null = null;

export function setPendingPhone(phone: string | null) {
  pendingPhone = phone;
}

export function getPendingPhone(): string | null {
  return pendingPhone;
}
