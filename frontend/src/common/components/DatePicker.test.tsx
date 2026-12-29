import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import DatePicker from "./DatePicker";

it("includes the field and displayed date in the trigger and names the selected calendar day", async () => {
  const user = userEvent.setup();
  const props = { "aria-label": "Planned Start", onChange: vi.fn() };
  const { rerender } = render(<DatePicker {...props} />);
  expect(
    screen.getByRole("button", { name: "Planned Start: Pick a date" }),
  ).toBeVisible();
  rerender(<DatePicker {...props} value={new Date(2026, 10, 4)} />);
  const trigger = screen.getByRole("button", {
    name: "Planned Start: Nov 4, 2026",
  });
  await user.click(trigger);
  expect(
    screen.getByRole("button", {
      name: /Wednesday, November 4, 2026, selected/,
    }),
  ).toBeVisible();
  await user.keyboard("{Escape}");
  expect(trigger).toHaveFocus();
});
