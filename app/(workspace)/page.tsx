import type { Metadata } from "next";
import { messages } from "@/config/languages";
import { HomeView } from "@/starter/tour";

export const metadata: Metadata = { title: messages.nav.home };

export default function HomePage() {
  return <HomeView />;
}
