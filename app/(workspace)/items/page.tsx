import type { Metadata } from "next";
import { messages } from "@/config/languages";
import { ItemsPage } from "@/features/items/public";

export const metadata: Metadata = {
  title: messages.nav.items,
  description: messages.items.description,
};

export default function ItemsRoute() {
  return <ItemsPage />;
}
