"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Button, Card, Grid, Modal, Stack, Text } from "@mantine/core";
import { FileText as FileTextIcon, Plus as PlusIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { uiTokens } from "@/styles/theme";
import { showToast } from "@/lib/notifications";
import type { ItemFormValues } from "../schemas/item";
import { useItemsUiStore } from "../stores/items-ui";
import { useItemsStore } from "../stores/items-store";
import { ItemForm } from "./item-form";
import { ItemList } from "./item-list";

export function ItemsPage() {
  const { t } = useTranslation();

  const items = useItemsStore((state) => state.items);
  const addItem = useItemsStore((state) => state.addItem);
  const updateItem = useItemsStore((state) => state.updateItem);
  const removeItem = useItemsStore((state) => state.removeItem);

  const search = useItemsUiStore((state) => state.search);
  const setSearch = useItemsUiStore((state) => state.setSearch);
  const selectedItemId = useItemsUiStore((state) => state.selectedItemId);
  const selectItem = useItemsUiStore((state) => state.selectItem);
  const clearSelection = useItemsUiStore((state) => state.clearSelection);

  const [isCreating, setIsCreating] = useState(false);
  const [deleteOpened, setDeleteOpened] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) {
      return items;
    }

    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term),
    );
  }, [items, search]);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedItemId) ?? null,
    [items, selectedItemId],
  );

  useEffect(() => {
    if (selectedItemId && !items.some((item) => item.id === selectedItemId)) {
      clearSelection();
    }
  }, [clearSelection, items, selectedItemId]);

  const startCreate = () => {
    setIsCreating(true);
    clearSelection();
  };

  const handleSelect = (id: string) => {
    setIsCreating(false);
    selectItem(id);
  };

  const handleCancel = () => {
    setIsCreating(false);
    clearSelection();
  };

  const handleCreate = async (values: ItemFormValues) => {
    const created = addItem(values);
    setIsCreating(false);
    selectItem(created.id);
    showToast({
      titleKey: "toast.itemCreated.title",
      messageKey: "toast.itemCreated.message",
      values: { title: created.title },
      tone: "success",
    });
  };

  const handleUpdate = async (values: ItemFormValues) => {
    if (!selectedItem) {
      return;
    }

    updateItem(selectedItem.id, values);
    showToast({
      titleKey: "toast.itemUpdated.title",
      messageKey: "toast.itemUpdated.message",
      values: { title: values.title },
      tone: "success",
    });
  };

  const handleDelete = async () => {
    if (!selectedItem) {
      return;
    }

    setDeleteFailed(false);
    try {
      const title = selectedItem.title;
      removeItem(selectedItem.id);
      setDeleteOpened(false);
      clearSelection();
      showToast({
        titleKey: "toast.itemDeleted.title",
        messageKey: "toast.itemDeleted.message",
        values: { title },
        tone: "success",
      });
    } catch {
      setDeleteFailed(true);
    }
  };

  return (
    <Stack gap="xl">
      <PageHeader
        title={t("items.title")}
        description={t("items.description")}
        actions={
          <Button
            leftSection={<PlusIcon size={uiTokens.icons.control} />}
            onClick={startCreate}
          >
            {t("items.new")}
          </Button>
        }
      />

      <Grid gap="lg">
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Card withBorder radius="md" padding="md" h="100%">
            <ItemList
              items={filteredItems}
              totalCount={items.length}
              selectedId={selectedItemId}
              search={search}
              onSearchChange={setSearch}
              onSelect={handleSelect}
              onCreate={startCreate}
            />
          </Card>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 7 }}>
          <Card withBorder radius="md" padding="lg" h="100%">
            {isCreating ? (
              <ItemForm
                key="new"
                mode="create"
                initialValues={{ title: "", description: "" }}
                isSubmitting={false}
                onSubmit={handleCreate}
                onCancel={handleCancel}
              />
            ) : selectedItem ? (
              <ItemForm
                key={selectedItem.id}
                mode="edit"
                initialValues={{
                  title: selectedItem.title,
                  description: selectedItem.description,
                }}
                isSubmitting={false}
                onSubmit={handleUpdate}
                onCancel={handleCancel}
                deleteButtonRef={deleteButtonRef}
                onDelete={() => {
                  setDeleteFailed(false);
                  setDeleteOpened(true);
                }}
              />
            ) : (
              <EmptyState
                icon={<FileTextIcon size={uiTokens.icons.empty} />}
                title={t("items.selectTitle")}
                description={t("items.selectDescription")}
              />
            )}
          </Card>
        </Grid.Col>
      </Grid>

      <Modal
        opened={deleteOpened}
        onClose={() => setDeleteOpened(false)}
        onExitTransitionEnd={() => deleteButtonRef.current?.focus()}
        title={t("items.delete.title")}
        centered
      >
        <Stack gap="md">
          <Text>{t("items.delete.description")}</Text>
          {deleteFailed ? (
            <Alert color="red">{t("items.storageError")}</Alert>
          ) : null}
          <Button
            color="red"
            onClick={() => {
              void handleDelete();
            }}
          >
            {t("items.delete.confirm")}
          </Button>
        </Stack>
      </Modal>
    </Stack>
  );
}
