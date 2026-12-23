import { uiTokens } from "@/styles/theme";
import { useState } from "react";
import {
  Button,
  Stack,
  TextInput,
  Text,
  Title,
  PasswordInput,
  SegmentedControl,
  Alert,
  Modal,
  Switch,
} from "@mantine/core";
import { expect, userEvent, within } from "storybook/test";
import type { StoryObj } from "@storybook/react-vite";
import {
  PageContainer,
  Panel,
  ContentGrid,
  PageSection,
} from "@/components/shared/patterns";
const meta = { title: "Norian/Journeys" };
export default meta;
const words = {
  welcome: "Welcome back",
  email: "Email",
  password: "Password",
  error: "Sign-in failed",
  help: "Check your email and password, then try again.",
  signIn: "Sign in",
  title: "Deliveries",
  period: "Period",
  empty: "No deliveries in this period.",
  delivered: "delivered",
  alerts: "Delivery alerts",
  weekly: "Send a weekly summary",
  delayed: "Include delayed deliveries from international partners",
  archive: "Archive report",
  confirm: "Archive this report?",
  restore: "You can restore it from the archive.",
  cancel: "Cancel",
  waiting: "Waiting for a connection",
  queued:
    "Two changes are saved on this device. Sync will resume automatically.",
};
export function SignIn() {
  return (
    <PageContainer reading>
      <Panel>
        <Stack>
          <Title order={1}>{words.welcome}</Title>
          <TextInput label={words.email} type="email" autoComplete="email" />
          <PasswordInput
            label={words.password}
            autoComplete="current-password"
          />
          <Alert color={uiTokens.colors.danger} title={words.error}>
            {words.help}
          </Alert>
          <Button>{words.signIn}</Button>
        </Stack>
      </Panel>
    </PageContainer>
  );
}
const accounts = [
  "Montreal",
  "Lisbon",
  "Cooperativa de distribución internacional del Mediterráneo",
];
function Overview({ empty = false }: { empty?: boolean }) {
  const [period, setPeriod] = useState("Month");
  return (
    <PageContainer>
      <Title order={1}>{words.title}</Title>
      <SegmentedControl
        aria-label={words.period}
        value={period}
        onChange={setPeriod}
        data={["Week", "Month"]}
      />
      {empty ? (
        <Panel>
          <Text>{words.empty}</Text>
        </Panel>
      ) : (
        <ContentGrid>
          {accounts.map((name, i) => (
            <Panel key={name}>
              <PageSection title={name}>
                <Text>
                  {(i + 1) * (period === "Month" ? 48 : 12)} {words.delivered}
                </Text>
              </PageSection>
            </Panel>
          ))}
        </ContentGrid>
      )}
    </PageContainer>
  );
}
export const Summary: StoryObj = {
  render: () => <Overview />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText("Week"));
    await expect(canvas.getByText("12 delivered")).toBeVisible();
  },
};
export const EmptyPeriod = () => <Overview empty />;
export function Preferences() {
  return (
    <PageContainer reading>
      <Panel>
        <PageSection title={words.alerts}>
          <Switch label={words.weekly} defaultChecked />
          <Switch label={words.delayed} />
        </PageSection>
      </Panel>
    </PageContainer>
  );
}
export function Archive() {
  const [open, setOpen] = useState(false);
  return (
    <PageContainer reading>
      <Button onClick={() => setOpen(true)}>{words.archive}</Button>
      <Modal opened={open} onClose={() => setOpen(false)} title={words.confirm}>
        <Stack>
          <Text>{words.restore}</Text>
          <Button onClick={() => setOpen(false)}>{words.cancel}</Button>
        </Stack>
      </Modal>
    </PageContainer>
  );
}
export function Offline() {
  return (
    <PageContainer reading>
      <Alert title={words.waiting}>{words.queued}</Alert>
    </PageContainer>
  );
}
