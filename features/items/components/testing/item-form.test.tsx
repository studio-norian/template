import { expect, it, vi } from "vitest";
import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nextProvider } from "react-i18next";
import { render } from "@/testing/render";
import { createTestI18n } from "@/testing/i18n";
import { ItemForm } from "../item-form";

it("disables editing and duplicate submission until the pending save completes", async () => {
  const pending = Promise.withResolvers<void>();
  const save = vi.fn(() => pending.promise);
  const cancel = vi.fn();
  const user = userEvent.setup();
  render(
    <I18nextProvider i18n={createTestI18n()}>
      <ItemForm
        mode="edit"
        initialValues={{ title: "Original", description: "" }}
        isSubmitting={false}
        onSubmit={save}
        onCancel={cancel}
      />
    </I18nextProvider>,
  );
  const title = screen.getByRole("textbox", { name: "Title" });
  const submit = screen.getByRole("button", { name: "Save changes" });
  await user.clear(title);
  await user.type(title, " Changed ");
  await user.click(submit);
  expect(save).toHaveBeenCalledWith({ title: "Changed", description: "" });
  expect(title).toBeDisabled();
  expect(screen.getByRole("textbox", { name: "Description" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
  await user.click(submit);
  expect(save).toHaveBeenCalledTimes(1);
  await act(async () => {
    pending.resolve();
    await pending.promise;
  });
  await waitFor(() => expect(title).toBeEnabled());
  expect(title).toHaveValue("Changed");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(cancel).toHaveBeenCalledOnce();
});
