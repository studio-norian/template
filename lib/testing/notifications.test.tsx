import { messages } from "@/config/languages";
import { Notifications, notifications } from "@mantine/notifications";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it } from "vitest";
import { render } from "@/testing/render";
import { showToast } from "../notifications";

beforeEach(() => {
  notifications.clean();
});

afterEach(() => {
  notifications.clean();
});

function Trigger() {
  return (
    <button
      type="button"
      onClick={() =>
        showToast({
          titleKey: "settings.title",
          messageKey: "settings.description",
          tone: "success",
        })
      }
    >
      Show toast
    </button>
  );
}

it("renders translated feedback with a tone and an accessible close button", async () => {
  const user = userEvent.setup();
  render(
    <>
      <Notifications position="bottom-right" />
      <Trigger />
    </>,
  );

  await user.click(screen.getByRole("button", { name: "Show toast" }));

  expect(await screen.findByText(messages.settings.title)).toBeInTheDocument();
  expect(screen.getByText(messages.settings.description)).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent(messages.settings.title);
  expect(
    screen.getByRole("button", { name: messages.common.close }),
  ).toBeInTheDocument();
});
