import { z } from "zod";

export const itemFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "items.validation.titleRequired")
    .max(120, "items.validation.titleTooLong"),
  description: z
    .string()
    .trim()
    .max(2000, "items.validation.descriptionTooLong"),
});

export const itemSchema = itemFormSchema.extend({
  id: z.string().min(1),
});

export const persistedItemsSchema = z.object({
  items: z.array(itemSchema),
});

export type ItemFormValues = z.infer<typeof itemFormSchema>;
export type Item = z.infer<typeof itemSchema>;
export type PersistedItems = z.infer<typeof persistedItemsSchema>;
