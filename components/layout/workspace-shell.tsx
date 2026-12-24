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
  useMantineTheme,
  Burger,
  Group,
  NavLink,
  ScrollArea,
  Stack,
  Text,
} from "@mantine/core";
import { MobileNavigation } from "@/components/shared/patterns";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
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

  const theme = useMantineTheme();
  const desktop = useMediaQuery(`(min-width: ${theme.breakpoints.sm})`);
  useEffect(() => {
    if (desktop) closeMobile();
  }, [desktop, closeMobile]);

  useEffect(() => {
    closeMobile();
  }, [pathname, closeMobile]);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  const links = (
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
  );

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
          mobile: true,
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
              aria-haspopup="dialog"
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
                    src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/brand/logo.svg`}
                    alt=""
                    width={uiTokens.icons.feature}
                    height={uiTokens.icons.feature}
                  />
                  <Image
                    className={logoClass.dark}
                    src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/brand/logo-dark.svg`}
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
        visibleFrom="sm"
        inert={collapsed}
        aria-label={t("nav.primary")}
      >
        <AppShell.Section grow>
          <ScrollArea className={ui.fill} type="auto">
            {links}
          </ScrollArea>
        </AppShell.Section>
      </AppShell.Navbar>

      <MobileNavigation
        opened={mobileOpened}
        onClose={closeMobile}
        title={t("nav.primary")}
        closeLabel={t("nav.closeNavigation")}
      >
        {links}
      </MobileNavigation>
      <AppShell.Main>
        <div className={ui.workspace}>{children}</div>
      </AppShell.Main>
    </AppShell>
  );
}
