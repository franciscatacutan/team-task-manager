import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { getProjectPermissions } from "../utils/projectPermissions";
import ProjectHeader from "./ProjectHeader";

vi.mock("../hooks/useUpdateProject", () => ({
  useUpdateProject: () => ({ mutateAsync: vi.fn() }),
}));

it("keeps archived project details reachable with the keyboard without exposing write actions", async () => {
  const user = userEvent.setup();
  render(
    <ProjectHeader
      teamKey="TEAM"
      project={{
        name: "Launch",
        key: "LAUNCH",
        teamKey: "TEAM",
        description: "Release checklist",
        status: "DELETED",
        readOnly: true,
        createdBy: {
          firstName: "Maya",
          lastName: "Reyes",
          email: "maya@example.com",
        },
        createdAt: "2026-12-01",
        updatedAt: "2026-12-02",
        lastActivityAt: "2026-12-02",
      }}
      permissions={getProjectPermissions({
        teamRole: "OWNER",
        isReadOnly: true,
      })}
      onCreateTask={vi.fn()}
    />,
  );
  const toggle = screen.getByRole("button", { name: "Project details" });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(screen.getByText("Release checklist")).not.toBeVisible();
  toggle.focus();
  await user.keyboard("{Enter}");
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("Release checklist")).toBeVisible();
  expect(screen.getByText("maya@example.com")).toBeVisible();
  expect(screen.getByText("Maya Reyes")).not.toHaveClass("truncate");
  expect(screen.getByText("by Maya Reyes")).not.toHaveClass("truncate");
  expect(
    screen.queryByRole("button", { name: /create task/i }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: /edit due date/i }),
  ).not.toBeInTheDocument();
  await user.keyboard(" ");
  expect(screen.getByText("Release checklist")).not.toBeVisible();
  expect(toggle).toHaveFocus();
});
