// Phone login with Supabase Auth. Supabase texts the code through Twilio Verify
// (set up in the Supabase dashboard under Authentication > Providers > Phone).
// signInWithOtp creates the account on first use, so sign up and log in are the same flow.
// Free testing: add test phone numbers with fixed codes on that same dashboard page.
import type { AuthError, Session } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";

import { supabase } from "@/lib/supabase";

// `id` is auth.users.id, which maps to public.user.auth_id.
export type AuthUser = {
  id: string;
  phone: string;
};

let user: AuthUser | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function setSession(session: Session | null) {
  // Supabase stores phone numbers without the "+".
  user = session ? { id: session.user.id, phone: session.user.phone ? `+${session.user.phone.replace(/^\+/, "")}` : "" } : null;
  loaded = true;
  listeners.forEach((listener) => listener());
}

// Also fires once on startup with the saved login, if there is one
supabase.auth.onAuthStateChange((_event, session) => setSession(session));

// Turns Supabase errors into messages that are safe to show on screen.
function toFriendlyError(error: AuthError): Error {
  console.warn("[auth]", error.code, error.message);
  switch (error.code) {
    case "otp_expired": // Supabase uses this for both wrong and expired codes
      return new Error('That code is wrong or expired. Try again or tap "Resend code".');
    case "over_sms_send_rate_limit":
    case "over_request_rate_limit":
      return new Error("Too many tries. Wait a few minutes and try again.");
    default:
      return new Error("Something went wrong. Check your internet and try again.");
  }
}

// `phone` is E.164, e.g. "+15551234567".
export async function sendPhoneCode(phone: string): Promise<void> {
  if (!/^\+1\d{10}$/.test(phone)) throw new Error("Enter a 10-digit US phone number.");
  const { error } = await supabase.auth.signInWithOtp({ phone });
  if (error) throw toFriendlyError(error);
}

export async function verifyPhoneCode(phone: string, code: string): Promise<void> {
  if (!/^\d{6}$/.test(code)) throw new Error("Enter the 6-digit code.");
  const { error } = await supabase.auth.verifyOtp({ phone, token: code, type: "sms" });
  if (error) throw toFriendlyError(error);
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAuthUser(): AuthUser | null {
  return useSyncExternalStore(subscribe, () => user, () => user);
}

export function useAuthLoaded(): boolean {
  return useSyncExternalStore(subscribe, () => loaded, () => loaded);
}
