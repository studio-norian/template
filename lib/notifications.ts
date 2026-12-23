"use client";

import { notifications } from "@mantine/notifications";
import { CircleCheck, CircleX, Info } from "lucide-react";
import { createElement } from "react";
import { i18n } from "@/lib/i18n";
import ui from "@/styles/layout.module.css";
import { uiTokens } from "@/styles/theme";

export type ToastTone = "success" | "info" | "error";

const tones = {
  success: { color: uiTokens.colors.success, icon: CircleCheck },
  info: { color: uiTokens.colors.info, icon: Info },
  error: { color: uiTokens.colors.danger, icon: CircleX },
} as const;

type ShowToastOptions = {
  messageKey: string;
  titleKey?: string;
  tone?: ToastTone;
  values?: Record<string, unknown>;
  id?: string;
};

/**
 * Shows transient feedback for a completed action. Keep validation and storage
 * errors visible in the interface as well; a toast must never be their only home.
 */
export function showToast({
  messageKey,
  titleKey,
  tone = "info",
  values,
  id,
}: ShowToastOptions) {
  const { color, icon } = tones[tone];
  const translationValues = values ?? {};

  return notifications.show({
    id,
    classNames: { description: ui.toastDescription },
    title: titleKey ? i18n.t(titleKey, translationValues) : undefined,
    message: i18n.t(messageKey, translationValues),
    color,
    icon: createElement(icon, { size: 18, "aria-hidden": true }),
    closeButtonProps: { "aria-label": i18n.t("common.close") },
    role: tone === "error" ? "alert" : "status",
    autoClose: uiTokens.feedback.toastAutoClose,
  });
}
