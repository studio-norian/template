"use client";

import ui from "@/styles/layout.module.css";
import { Badge, Group, NavLink, Stack, Text, TextInput } from "@mantine/core";
import { FileText as FileTextIcon, Search as SearchIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { EmptyState } from "@/components/shared/empty-state";
import { uiTokens } from "@/styles/theme";
import type { Item } from "../schemas/item";

type ItemListProps = {
  items: Item[];
  totalCount: number;
  selectedId: string | null;
  search: string;
  onSearchChange: (value: string) => void;
  onSelect: (id: string) => void;
  onCreate: () => void;
};

export function ItemList({
  items,
  totalCount,
  selectedId,
  search,
  onSearchChange,
  onSelect,
  onCreate,
}: ItemListProps) {
  const { t } = useTranslation();

  return (
    <Stack className={ui.gapMD}>
      <Group className={ui.gapSM} justify="space-between">
        <Text className={ui.strong}>{t("items.title")}</Text>
        <Badge variant="light" color={uiTokens.colors.neutral}>
          {totalCount}
        </Badge>
      </Group>

      {totalCount > 0 ? (
        <TextInput
          placeholder={t("items.searchPlaceholder")}
          value={search}
          onChange={(event) => onSearchChange(event.currentTarget.value)}
          leftSection={<SearchIcon size={uiTokens.icons.control} />}
          aria-label={t("common.search")}
        />
      ) : null}

      {totalCount === 0 ? (
        <EmptyState
          icon={<FileTextIcon size={uiTokens.icons.empty} />}
          title={t("items.emptyTitle")}
          description={t("items.emptyDescription")}
          actionLabel={t("items.new")}
          onAction={onCreate}
        />
      ) : items.length === 0 ? (
        <Text className={ui.mutedBlockCenter}>{t("items.noMatches")}</Text>
      ) : (
        <div className={ui.list}>
          <Stack className={ui.insetGapXXS}>
            {items.map((item) => (
              <NavLink
                key={item.id}
                component="button"
                type="button"
                label={item.title}
                description={item.description || "—"}
                active={selectedId === item.id}
                onClick={() => onSelect(item.id)}
                variant="light"
                noWrap
              />
            ))}
          </Stack>
        </div>
      )}
    </Stack>
  );
}
