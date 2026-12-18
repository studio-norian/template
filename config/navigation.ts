import type { MessageKey } from "./languages";
import { House, List, Settings, type LucideIcon } from "lucide-react";
export const routes = {
  home: "/",
  items: "/items",
  settings: "/settings",
  "not-found": "/missing-ui-audit-route",
} as const;
export const navigation = [
  { href: routes["home"], labelKey: "nav.home", icon: House },
  { href: routes["items"], labelKey: "nav.items", icon: List },
  { href: routes["settings"], labelKey: "nav.settings", icon: Settings },
] as const satisfies readonly {
  href: string;
  labelKey: MessageKey;
  icon: LucideIcon;
}[];
