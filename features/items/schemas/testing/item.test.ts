import { describe, expect, it } from "vitest";
import {
  itemFormSchema,
  persistedItemsSchema,
} from "@/features/items/schemas/item";

describe("item input contracts", () => {
  it("trims accepted input before saving", () => {
    expect(
      itemFormSchema.parse({ title: "  Task  ", description: "  Notes  " }),
    ).toEqual({
      title: "Task",
      description: "Notes",
    });
  });

  it.each([
    { title: "   ", description: "" },
    { title: "x".repeat(121), description: "" },
    { title: "Task", description: "x".repeat(2001) },
  ])("rejects invalid form input: %j", (input) => {
    expect(itemFormSchema.safeParse(input).success).toBe(false);
  });

  it("rejects persisted records without an identity", () => {
    expect(
      persistedItemsSchema.safeParse({
        items: [{ title: "Task", description: "" }],
      }).success,
    ).toBe(false);
  });
});
