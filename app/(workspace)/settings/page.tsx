import type { Metadata } from "next";
import en from "@/lib/i18n/locales/en/common.json";
import { SettingsPage } from "@/features/settings/components/settings-page";

export const metadata: Metadata = { title: en.nav.settings };

export default function SettingsRoute() {
  return <SettingsPage />;
}
