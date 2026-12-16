"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AppShell,
  Burger,
  Group,
  NavLink,
  ScrollArea,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  House as HouseIcon,
  List as ListIcon,
  Settings as SettingsIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { usePreferencesStore } from "@/stores/preferences";
import { uiTokens } from "@/styles/theme";
import { LanguageMenu } from "./language-menu";
import { ThemeToggle } from "./theme-toggle";

const navigation = [
  { href: "/", labelKey: "nav.home", icon: HouseIcon },
  { href: "/items", labelKey: "nav.items", icon: ListIcon },
  { href: "/settings", labelKey: "nav.settings", icon: SettingsIcon },
] as const;

export function WorkspaceShell({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const [mobileOpened, { toggle: toggleMobile, close: closeMobile }] =
    useDisclosure(false);
  const collapsed = usePreferencesStore((state) => state.sidebarCollapsed);
  const toggleSidebar = usePreferencesStore((state) => state.toggleSidebar);

  useEffect(() => {
    closeMobile();
  }, [pathname, closeMobile]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <AppShell
      header={{ height: uiTokens.layout.headerHeight }}
      navbar={{
        width: uiTokens.layout.navbarWidth,
        breakpoint: "sm",
        collapsed: {
          mobile: !mobileOpened,
          desktop: collapsed,
        },
      }}
      padding="lg"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between" wrap="nowrap">
          <Group gap="sm" wrap="nowrap">
            <Burger
              hiddenFrom="sm"
              opened={mobileOpened}
              onClick={toggleMobile}
              aria-label={t(
                mobileOpened ? "nav.closeNavigation" : "nav.openNavigation",
              )}
              aria-expanded={mobileOpened}
              aria-controls="workspace-navigation"
              size="sm"
            />
            <Burger
              visibleFrom="sm"
              opened={!collapsed}
              onClick={toggleSidebar}
              aria-label={t("nav.toggleNavigation")}
              aria-expanded={!collapsed}
              aria-controls="workspace-navigation"
              size="sm"
            />
            <Group gap="xs" wrap="nowrap">
              <Title order={2} size="h4">
                {t("app.shortName")}
              </Title>
              <Text size="xs" c="dimmed" visibleFrom="sm">
                {t("app.stackLabel")}
              </Text>
            </Group>
          </Group>

          <Group gap="xs" wrap="nowrap">
            <LanguageMenu />
            <ThemeToggle />
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar
        id="workspace-navigation"
        p="md"
        aria-label={t("nav.toggleNavigation")}
      >
        <AppShell.Section grow>
          <ScrollArea h="100%" type="auto">
            <Stack gap="xxs">
              {navigation.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.href}
                    component={Link}
                    href={item.href}
                    label={t(item.labelKey)}
                    leftSection={<Icon size={uiTokens.icons.action} />}
                    active={isActive(item.href)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    onClick={closeMobile}
                    variant="light"
                  />
                );
              })}
            </Stack>
          </ScrollArea>
        </AppShell.Section>

        <AppShell.Section>
          <Text size="xs" c="dimmed" ta="center" py="xs">
            {t("app.name")}
          </Text>
        </AppShell.Section>
      </AppShell.Navbar>

      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
  );
}
