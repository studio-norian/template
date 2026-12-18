import type { Metadata } from "next";
import { messages } from "@/config/languages";
import { SettingsPage } from "@/features/settings/public";

export const metadata: Metadata = { title: messages.nav.settings };

export default function SettingsRoute() {
  return <SettingsPage />;
}
