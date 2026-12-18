"use client";

import ui from "@/styles/layout.module.css";
import { useEffect, type ReactNode } from "react";
import logoClass from "./brand.module.css";
import brand from "@/config/brand.json";
import Image from "next/image";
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
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { navigation } from "@/config/navigation";
import { useTranslation } from "react-i18next";
import { usePreferencesStore } from "@/stores/preferences";
import { productDesign } from "@/styles/style-profiles";
import { uiTokens } from "@/styles/theme";
import { LanguageMenu } from "./language-menu";
import { ThemeToggle } from "./theme-toggle";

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
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <AppShell
      header={{ height: uiTokens.layout.headerHeight }}
      navbar={{
        width:
          productDesign.navigation === "compact"
            ? uiTokens.layout.compactNavbar
            : uiTokens.layout.navbarWidth,
        breakpoint: "sm",
        collapsed: {
          mobile: !mobileOpened,
          desktop: collapsed,
        },
      }}
    >
      <AppShell.Header>
        <Group className={ui.fillBar} justify="space-between" wrap="nowrap">
          <Group className={ui.gapSM} wrap="nowrap">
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
            <Group className={ui.gapXS} wrap="nowrap">
              {brand.showLogo && (
                <>
                  <Image
                    className={logoClass.light}
                    src="/brand/logo.svg"
                    alt=""
                    width={uiTokens.icons.feature}
                    height={uiTokens.icons.feature}
                  />
                  <Image
                    className={logoClass.dark}
                    src="/brand/logo-dark.svg"
                    alt=""
                    width={uiTokens.icons.feature}
                    height={uiTokens.icons.feature}
                  />
                </>
              )}
              <Text className={ui.bold} size="lg" lineClamp={1}>
                {t("app.shortName")}
              </Text>
            </Group>
          </Group>

          <Group className={ui.gapXS} wrap="nowrap">
            <LanguageMenu />
            <ThemeToggle />
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar
        className={ui.panel}
        id="workspace-navigation"

        aria-label={t("nav.toggleNavigation")}
      >
        <AppShell.Section grow>
          <ScrollArea className={ui.fill} type="auto">
            <Stack className={ui.gapXXS}>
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
      </AppShell.Navbar>

      <AppShell.Main>
        <div className={ui.workspace}>{children}</div>
      </AppShell.Main>
    </AppShell>
  );
}
