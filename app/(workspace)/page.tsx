import type { Metadata } from "next";
import { messages } from "@/config/languages";
import { HomeView } from "@/features/home/public";

export const metadata: Metadata = { title: messages.nav.home };

export default function HomePage() {
  return <HomeView />;
}
