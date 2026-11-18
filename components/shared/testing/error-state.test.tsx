import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ErrorState } from "@/components/shared/error-state";
import { render } from "@/testing/render";

describe("ErrorState recovery", () => {
  it("shows the failure and invokes retry when requested", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(
      <ErrorState
        title="Save failed"
        description="Try again later"
        retryLabel="Retry"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Save failed");
    expect(screen.getByText("Try again later")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("does not offer a retry action when no handler exists", () => {
    render(<ErrorState title="Save failed" retryLabel="Retry" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
