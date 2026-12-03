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
          titleKey: "toast.itemCreated.title",
          messageKey: "toast.itemCreated.message",
          values: { title: "Shopping" },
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

  expect(await screen.findByText("Item created")).toBeInTheDocument();
  expect(screen.getByText("Shopping was saved locally.")).toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent("Item created");
  expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
});
