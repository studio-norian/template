import type { Metadata } from "next";
import en from "@/lib/i18n/locales/en/common.json";
import { ItemsPage } from "@/features/items/components/items-page";

export const metadata: Metadata = {
  title: en.nav.items,
  description: en.items.description,
};

export default function ItemsRoute() {
  return <ItemsPage />;
}
