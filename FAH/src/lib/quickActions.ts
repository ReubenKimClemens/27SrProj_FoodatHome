// Shared state for the "+" quick actions menu. The nav bar opens it, and the
// tabs layout draws it above the screens but below the nav bar.
import { useSyncExternalStore } from "react";

type QuickActionsState = {
  open: boolean;
  navHeight: number;
};

let state: QuickActionsState = { open: false, navHeight: 0 };
const listeners = new Set<() => void>();

function update(next: Partial<QuickActionsState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

export function setQuickActionsOpen(open: boolean) {
  update({ open });
}

export function setNavHeight(navHeight: number) {
  if (navHeight !== state.navHeight) update({ navHeight });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useQuickActions(): QuickActionsState {
  return useSyncExternalStore(subscribe, () => state, () => state);
}
