// Whether the logged-in person still needs the setup steps, plus what they
// picked along the way so the "All set" screen can sum it up.
import { useSyncExternalStore } from "react";

import { finishOnboarding, isOnboarded } from "@/lib/foodData";

type Status = "unknown" | "needed" | "done";

type SetupAnswers = {
  name: string;
  monthlyBudget: number | null;
  itemCount: number;
};

let status: Status = "unknown";
let answers: SetupAnswers = { name: "", monthlyBudget: null, itemCount: 0 };
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export async function loadOnboardingStatus(): Promise<void> {
  try {
    status = (await isOnboarded()) ? "done" : "needed";
  } catch {
    // If the check fails, don't trap them in setup
    status = "done";
  }
  emit();
}

export function resetOnboardingStatus() {
  if (status === "unknown") return;
  status = "unknown";
  answers = { name: "", monthlyBudget: null, itemCount: 0 };
  emit();
}

export async function completeOnboarding(): Promise<void> {
  await finishOnboarding();
  status = "done";
  emit();
}

export function setSetupAnswers(next: Partial<SetupAnswers>) {
  answers = { ...answers, ...next };
}

export function getSetupAnswers(): SetupAnswers {
  return answers;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useOnboardingStatus(): Status {
  return useSyncExternalStore(subscribe, () => status, () => status);
}
