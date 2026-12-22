"use client";
import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import {
  Button,
  Modal,
  Menu,
  Drawer,
  TextInput,
  Badge,
  Progress,
  Table,
} from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import css from "./patterns.module.css";
type Body = { children: ReactNode };
export function PageContainer({
  children,
  reading = false,
}: Body & { reading?: boolean }) {
  return (
    <div className={css.page} data-reading={reading}>
      {children}
    </div>
  );
}
export function PageSection({ title, children }: Body & { title: string }) {
  return (
    <section className={css.section}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}
export function Panel({ children }: Body) {
  return <div className={css.panel}>{children}</div>;
}
export function ContentGrid({ children }: Body) {
  return <div className={css.grid}>{children}</div>;
}
export function Toolbar({ label, children }: Body & { label: string }) {
  return (
    <div role="group" aria-label={label} className={css.row}>
      {children}
    </div>
  );
}
export function FormSection({ legend, children }: Body & { legend: string }) {
  return (
    <fieldset className={css.fields}>
      <legend>{legend}</legend>
      {children}
    </fieldset>
  );
}
export function FormActions({ children }: Body) {
  return <div className={css.actions}>{children}</div>;
}
export function ButtonGroup({ label, children }: Body & { label: string }) {
  return <Toolbar label={label}>{children}</Toolbar>;
}
export function InlineFeedback({
  error = false,
  children,
}: Body & { error?: boolean }) {
  return (
    <div
      role={error ? "alert" : "status"}
      data-failed={error}
      className={css.feedback}
    >
      {children}
    </div>
  );
}
export function ProgressState({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return <Progress aria-label={label} value={value} />;
}
export function StatusBadge({
  tone,
  children,
}: Body & { tone: "positive" | "negative" | "pending" }) {
  return (
    <Badge
      variant="light"
      color={
        tone === "positive" ? "teal" : tone === "negative" ? "red" : "orange"
      }
    >
      {children}
    </Badge>
  );
}
export function SearchField({
  label,
  query,
  onChange,
}: {
  label: string;
  query: string;
  onChange: (value: string) => void;
}) {
  return (
    <TextInput
      type="search"
      label={label}
      value={query}
      onChange={(e) => onChange(e.currentTarget.value)}
    />
  );
}
export function FilterBar({ label, children }: Body & { label: string }) {
  return (
    <search aria-label={label} className={css.row}>
      {children}
    </search>
  );
}
export function NoResults({
  message,
  resetLabel,
  onReset,
}: {
  message: string;
  resetLabel: string;
  onReset: () => void;
}) {
  return (
    <div className={css.section}>
      <InlineFeedback>{message}</InlineFeedback>
      <Button variant="default" onClick={onReset}>
        {resetLabel}
      </Button>
    </div>
  );
}
export function DataList({
  items,
}: {
  items: readonly { id: string; content: ReactNode }[];
}) {
  return (
    <ul className={css.section}>
      {items.map((i) => (
        <li key={i.id}>{i.content}</li>
      ))}
    </ul>
  );
}
export function DataTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: { id: string; cells: ReactNode[] }[];
}) {
  return (
    <div className={css.scroll} tabIndex={0} role="region" aria-label={caption}>
      <Table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              {r.cells.map((cell, i) => (
                <td key={columns[i]}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
export function Breadcrumbs({
  label,
  links,
}: {
  label: string;
  links: { title: string; href: string }[];
}) {
  return (
    <nav aria-label={label}>
      <ol className={css.row}>
        {links.map((link, i) => (
          <li key={link.href}>
            {i === links.length - 1 ? (
              <span aria-current="page">{link.title}</span>
            ) : (
              <a href={link.href}>{link.title}</a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
export function ActionMenu({
  label,
  actions,
}: {
  label: string;
  actions: { label: string; run: () => void }[];
}) {
  return (
    <Menu>
      <Menu.Target>
        <Button variant="default">{label}</Button>
      </Menu.Target>
      <Menu.Dropdown>
        {actions.map((a) => (
          <Menu.Item key={a.label} onClick={a.run}>
            {a.label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
type Dialog = Body & {
  opened: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
};
export function ResponsiveDialog({
  opened,
  onClose,
  title,
  children,
  closeLabel,
}: Dialog) {
  const mobile = useMediaQuery("(max-width: 48em)");
  return (
    <Modal
      opened={opened}
      title={title}
      onClose={onClose}
      fullScreen={mobile}
      closeButtonProps={{ "aria-label": closeLabel }}
    >
      {children}
    </Modal>
  );
}
export function ConfirmAction({
  title,
  children,
  opened,
  onClose,
  confirmLabel,
  cancelLabel,
  confirm,
}: Omit<Dialog, "closeLabel"> & {
  confirmLabel: string;
  cancelLabel: string;
  confirm: () => void;
}) {
  return (
    <ResponsiveDialog
      opened={opened}
      onClose={onClose}
      title={title}
      closeLabel={cancelLabel}
    >
      {children}
      <FormActions>
        <Button variant="default" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button color="red.9" onClick={confirm}>
          {confirmLabel}
        </Button>
      </FormActions>
    </ResponsiveDialog>
  );
}
export function MobileNavigation({
  opened,
  onClose,
  title,
  children,
  closeLabel,
}: Dialog) {
  return (
    <Drawer
      opened={opened}
      title={title}
      onClose={onClose}
      closeButtonProps={{ "aria-label": closeLabel }}
    >
      <nav aria-label={title}>{children}</nav>
    </Drawer>
  );
}
export function AdaptiveSplitView({
  list,
  children,
  active,
  back,
  onBack,
}: Body & {
  list: ReactNode;
  active: boolean;
  back: string;
  onBack: () => void;
}) {
  const detail = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (active) {
      const target = detail.current;
      const first = target?.querySelector("input");
      if (first && first.getClientRects().length) first.focus();
    } else if (previous.current) {
      const trigger = previous.current;
      previous.current = null;
      if (trigger.isConnected && trigger.getClientRects().length)
        trigger.focus();
      else
        detail.current?.parentElement
          ?.querySelector<HTMLElement>("input,button")
          ?.focus();
    }
  }, [active]);
  return (
    <div
      className={css.split}
      data-active={active}
      onClickCapture={(e) => {
        if (!active && e.target instanceof Element)
          previous.current = e.target.closest("button");
      }}
    >
      <div className={css.list}>{list}</div>
      <div className={css.detail} ref={detail}>
        {active && (
          <Button className={css.back} variant="subtle" onClick={onBack}>
            {back}
          </Button>
        )}
        {children}
      </div>
    </div>
  );
}
