import { expect, it } from "vitest";
import { z } from "zod";
import { storageKey } from "@/config/storage";
import { localCollection } from "../local-collection";

const rows = z.array(z.object({ quantity: z.int().nonnegative() }));
function fixture(initial: string | null = null) {
  const values = new Map<string, string>();
  const key = storageKey("list");
  if (initial !== null) values.set(key, initial);
  const open = () => ({
    getItem: (k: string) => values.get(k) ?? null,
    setItem: (k: string, v: string) => {
      values.set(k, v);
    },
  });
  return { key, values, open, list: localCollection("list", rows, open) };
}
it("isolates names, reads the latest snapshot and migrates only on write", () => {
  const legacy = '[{"quantity":1}]';
  const { key, list, open, values } = fixture(legacy);
  expect(list.list()).toEqual([{ quantity: 1 }]);
  expect(values.get(key)).toBe(legacy);
  const other = localCollection("list", rows, open);
  other.update(() => [{ quantity: 3 }]);
  const saved = list.update(([row]) => [{ quantity: row.quantity - 1 }]);
  expect(saved).toEqual([{ quantity: 2 }]);
  expect(JSON.parse(values.get(key)!)).toEqual({ version: 1, rows: saved });
  expect(other.list()).toEqual(saved);
  expect(localCollection("other", rows, open).list()).toEqual([]);
});
it.each(["bad", '{"version":2,"rows":[]}', '[{"quantity":-1}]'])(
  "preserves unreadable data %s",
  (raw) => {
    const { list, values, key } = fixture(raw);
    expect(() => list.update(() => [])).toThrow();
    expect(values.get(key)).toBe(raw);
  },
);
it("surfaces denied access, rejected edits and write failures", () => {
  const denied = localCollection("list", rows, () => {
    throw Error("denied");
  });
  expect(() => denied.list()).toThrow("denied");
  const { list, values, open } = fixture();
  expect(() => list.update(() => [{ quantity: -1 }])).toThrow();
  expect(values.size).toBe(0);
  const full = localCollection("list", rows, () => ({
    ...open(),
    setItem: () => {
      throw Error("quota");
    },
  }));
  expect(() => full.update(() => [{ quantity: 1 }])).toThrow("quota");
  expect(list.list()).toEqual([]);
});
