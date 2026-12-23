"use client";

import ui from "@/styles/layout.module.css";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Group,
  Stack,
  Textarea,
  TextInput,
} from "@mantine/core";
import { Trash as TrashIcon } from "lucide-react";
import type { Ref } from "react";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { uiTokens } from "@/styles/theme";
import { itemFormSchema, type ItemFormValues } from "../schemas/item";

type ItemFormProps = {
  mode: "create" | "edit";
  initialValues: ItemFormValues;
  isSubmitting: boolean;
  errorMessage?: string;
  onSubmit: (values: ItemFormValues) => Promise<void>;
  onCancel: () => void;
  onDelete?: () => void;
  deleteButtonRef?: Ref<HTMLButtonElement>;
};

export function ItemForm({
  mode,
  initialValues,
  isSubmitting,
  errorMessage,
  onSubmit,
  onCancel,
  onDelete,
  deleteButtonRef,
}: ItemFormProps) {
  const { t } = useTranslation();
  const form = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: initialValues,
  });

  const pending = isSubmitting || form.formState.isSubmitting;

  const submit = form.handleSubmit(async (values) => {
    form.clearErrors("root");
    try {
      await onSubmit(values);
      form.reset(values);
    } catch {
      form.setError("root.storage", { message: "items.storageError" });
    }
  });

  return (
    <form onSubmit={submit} noValidate>
      <Stack className={ui.gapMD}>
        {errorMessage || form.formState.errors.root?.storage ? (
          <Alert color={uiTokens.colors.danger} variant="light">
            {errorMessage ?? t("items.storageError")}
          </Alert>
        ) : null}

        <Controller
          control={form.control}
          name="title"
          render={({ field, fieldState }) => (
            <TextInput
              label={t("items.form.title")}
              placeholder={t("items.form.titlePlaceholder")}
              value={field.value}
              name={field.name}
              ref={field.ref}
              disabled={pending}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={
                fieldState.error?.message
                  ? t(fieldState.error.message)
                  : undefined
              }
              required
              autoComplete="off"
              data-autofocus
            />
          )}
        />

        <Controller
          control={form.control}
          name="description"
          render={({ field, fieldState }) => (
            <Textarea
              label={t("items.form.description")}
              placeholder={t("items.form.descriptionPlaceholder")}
              value={field.value}
              name={field.name}
              ref={field.ref}
              disabled={pending}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={
                fieldState.error?.message
                  ? t(fieldState.error.message)
                  : undefined
              }
              minRows={4}
              autosize
              maxRows={8}
            />
          )}
        />

        <Group
          className={ui.gapSM}
          justify={onDelete ? "space-between" : "flex-end"}

          wrap="wrap"
        >
          {onDelete ? (
            <Button
              ref={deleteButtonRef}
              variant="subtle"
              color={uiTokens.colors.danger}
              leftSection={<TrashIcon size={uiTokens.icons.control} />}
              onClick={onDelete}
              disabled={pending}
            >
              {t("common.delete")}
            </Button>
          ) : null}

          <Group className={ui.endGapSM}>
            <Button variant="default" onClick={onCancel} disabled={pending}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" loading={pending}>
              {mode === "create"
                ? t("items.form.submitCreate")
                : t("items.form.submitSave")}
            </Button>
          </Group>
        </Group>
      </Stack>
    </form>
  );
}
