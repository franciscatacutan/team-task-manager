import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { expect, it, vi } from "vitest";
import UserMenu from "./UserMenu";

vi.mock("@/features/auth/hooks/useCurrentUser", () => ({
  useCurrentUser: () => ({ data: { firstName: "Avery", lastName: "Brooks" } }),
}));

it("shows first-name then last-name initials in the user menu", () => {
  render(
    <MemoryRouter>
      <UserMenu onLogout={vi.fn()} isLoggingOut={false} />
    </MemoryRouter>,
  );
  expect(screen.getByText("AB")).toBeVisible();
  expect(
    screen.getByRole("button", { name: "Open user menu for AB, Avery Brooks" }),
  ).toBeVisible();
});
