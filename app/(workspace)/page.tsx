import type { Metadata } from "next";
import en from "@/lib/i18n/locales/en/common.json";
import { HomeView } from "@/features/home/components/home-view";

export const metadata: Metadata = { title: en.nav.home };

export default function HomePage() {
  return <HomeView />;
}
