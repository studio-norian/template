import { useState } from "react";
import { Button, TextInput, Title, Text } from "@mantine/core";
import { FileText } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import {
  AdaptiveSplitView,
  PageContainer,
  PageSection,
  Panel,
  ContentGrid,
  InlineFeedback,
  StatusBadge,
  ProgressState,
  FormSection,
  FormActions,
  ActionMenu,
  DataTable,
  FilterBar,
  SearchField,
  NoResults,
  ConfirmAction,
  Breadcrumbs,
  DataList,
} from "@/components/shared/patterns";
const meta = { title: "Norian/Product patterns" };
export default meta;
const words = {
  heading: "Saved searches",
  description: "Keep a filter to run it again.",
  add: "Save search",
  cancel: "Cancel",
  remove: "Remove",
  error: "A name is required.",
  name: "Search name",
  long: "Solicitudes de revisión pendientes del equipo de planificación internacional",
  status: "Ready",
  pending: "Pending",
  failed: "Unavailable",
  retry: "Retry",
  loading: "Loading results",
  back: "Back to results",
  clear: "Clear search",
  none: "No matches",
  confirm: "Remove this saved search?",
  actions: "Actions",
};
export function Foundations() {
  return (
    <PageContainer>
      <PageHeader title={words.heading} description={words.description} />
      <ContentGrid>
        <Panel>
          <Title order={2}>{words.name}</Title>
          <Text>{words.long}</Text>
        </Panel>
        <Panel>
          <StatusBadge tone="positive">{words.status}</StatusBadge>
          <StatusBadge tone="pending">{words.pending}</StatusBadge>
          <StatusBadge tone="negative">{words.failed}</StatusBadge>
          <ProgressState label={words.loading} value={65} />
        </Panel>
      </ContentGrid>
    </PageContainer>
  );
}
export function States() {
  return (
    <PageContainer>
      <EmptyState
        title={words.heading}
        description={words.description}
        icon={<FileText />}
      />
      <LoadingState label={words.loading} />
      <ErrorState title={words.failed} description={words.long} />
      <InlineFeedback error>{words.error}</InlineFeedback>
    </PageContainer>
  );
}
export function Controls() {
  const [saved, setSaved] = useState("");
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  return (
    <PageContainer reading>
      <FormSection legend={words.heading}>
        <TextInput
          label={words.name}
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
          error={name ? undefined : words.error}
        />
        <FormActions>
          <Button loading>{words.loading}</Button>
          <Button disabled={!name.trim()} onClick={() => setSaved(name.trim())}>
            {words.add}
          </Button>
          {saved && (
            <ActionMenu
              label={words.actions}
              actions={[{ label: words.remove, run: () => setOpen(true) }]}
            />
          )}
        </FormActions>
        {saved && (
          <InlineFeedback>
            {saved} · {words.status}
          </InlineFeedback>
        )}
      </FormSection>
      <ConfirmAction
        opened={open}
        title={words.confirm}
        confirmLabel={words.remove}
        cancelLabel={words.cancel}
        onClose={() => setOpen(false)}
        confirm={() => {
          setName("");
          setSaved("");
          setOpen(false);
        }}
      >
        {saved}
      </ConfirmAction>
    </PageContainer>
  );
}
export function Collection() {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(false);
  return (
    <PageContainer>
      <Breadcrumbs
        label={words.back}
        links={[{ href: "#", title: words.heading }]}
      />
      <AdaptiveSplitView
        active={active}
        onBack={() => setActive(false)}
        back={words.back}
        list={
          <PageSection title={words.heading}>
            <FilterBar label={words.name}>
              <SearchField
                label={words.name}
                query={query}
                onChange={setQuery}
              />
            </FilterBar>
            {words.long.toLowerCase().includes(query.toLowerCase()) ? (
              <Button variant="light" onClick={() => setActive(true)}>
                {words.status}
              </Button>
            ) : (
              <NoResults
                message={words.none}
                resetLabel={words.clear}
                onReset={() => setQuery("")}
              />
            )}
          </PageSection>
        }
      >
        <Panel>{active ? words.long : words.description}</Panel>
      </AdaptiveSplitView>
      <DataTable
        caption={words.heading}
        columns={[words.name, words.status]}
        rows={[{ id: "1", cells: [words.long, words.pending] }]}
      />
      <DataList items={[{ id: "1", content: words.description }]} />
    </PageContainer>
  );
}
