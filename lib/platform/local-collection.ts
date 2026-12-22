import { storageKey } from "@/config/storage";
import { z } from "zod";

type Store = Pick<Storage, "getItem" | "setItem">;

// Small JSON collections on one device. Open storage lazily after hydration.
// A read immediately before a write reduces stale edits, but cannot lock tabs.
export function localCollection<T>(
  name: string,
  rows: z.ZodType<T[]>,
  open: () => Store = () => window.localStorage,
) {
  const key = storageKey(name);
  const snapshot = z.object({ version: z.literal(1), rows });
  function read(store: Store) {
    const raw = store.getItem(key);
    if (raw === null) return [];
    const data: unknown = JSON.parse(raw);
    // Older generated forms stored a bare array. Migrate on the next edit.
    return Array.isArray(data) ? rows.parse(data) : snapshot.parse(data).rows;
  }
  return {
    key,
    list: () => read(open()),
    update(change: (current: T[]) => T[]) {
      const store = open();
      const next = snapshot.parse({ version: 1, rows: change(read(store)) });
      store.setItem(key, JSON.stringify(next));
      return next.rows;
    },
  };
}
