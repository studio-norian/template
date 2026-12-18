"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
// Use the exported markup during hydration. Client-only navigations are already live.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
