"use client";

import { AdaptiveSplitView, PageContainer } from "@/components/shared/patterns";
import ui from "@/styles/layout.module.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, Button, Card, Modal, Stack, Text } from "@mantine/core";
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
  const createButtonRef = useRef<HTMLButtonElement>(null);
  const returnToHeaderRef = useRef(false);
  useEffect(() => {
    if (!isCreating && !selectedItemId && returnToHeaderRef.current) {
      returnToHeaderRef.current = false;
      createButtonRef.current?.focus();
    }
  }, [isCreating, selectedItemId]);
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
    returnToHeaderRef.current =
      document.activeElement === createButtonRef.current;
    setIsCreating(true);
    clearSelection();
  };

  const handleSelect = (id: string) => {
    returnToHeaderRef.current = false;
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

  const handleUpdate = async (id: string, values: ItemFormValues) => {
    updateItem(id, values);
    showToast({
      titleKey: "toast.itemUpdated.title",
      messageKey: "toast.itemUpdated.message",
      values: { title: values.title },
      tone: "success",
    });
  };

  const handleDelete = async () => {
    if (!selectedItem) {
      setDeleteOpened(false);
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
    <PageContainer>
      <PageHeader
        title={t("items.title")}
        description={t("items.description")}
        actions={
          !isCreating && (
            <Button
              ref={createButtonRef}
              leftSection={<PlusIcon size={uiTokens.icons.control} />}
              onClick={startCreate}
            >
              {t("items.new")}
            </Button>
          )
        }
      />

      <AdaptiveSplitView
        active={!!selectedItem || isCreating}
        back={t("items.back")}
        onBack={handleCancel}
        list={
          <Card className={ui.fillPanel}>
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
        }
      >
        <Card className={ui.fillCard}>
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
              onSubmit={(values) => handleUpdate(selectedItem.id, values)}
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
      </AdaptiveSplitView>

      <Modal
        opened={deleteOpened}
        onClose={() => setDeleteOpened(false)}
        onExitTransitionEnd={() => deleteButtonRef.current?.focus()}
        title={t("items.delete.title")}
        closeButtonProps={{ "aria-label": t("common.cancel") }}
        centered
      >
        <Stack className={ui.gapMD}>
          <Text>{t("items.delete.description")}</Text>
          {deleteFailed ? (
            <Alert color={uiTokens.colors.danger}>
              {t("items.storageError")}
            </Alert>
          ) : null}
          <Button
            color={uiTokens.colors.destructive}
            onClick={() => {
              void handleDelete();
            }}
          >
            {t("items.delete.confirm")}
          </Button>
        </Stack>
      </Modal>
    </PageContainer>
  );
}
