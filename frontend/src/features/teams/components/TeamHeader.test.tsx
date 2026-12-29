import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { getTeamPermissions } from "../utils/teamPermissions";
import TeamHeader from "./TeamHeader";

vi.mock("../hooks/useUpdateTeam", () => ({
  useUpdateTeam: () => ({ mutateAsync: vi.fn() }),
}));

const team = {
  key: "STUDIO",
  name: "Product Studio",
  createdAt: "2026-12-01",
  updatedAt: "2026-12-02",
  lastActivityAt: "2026-12-02",
};
const props = {
  teamKey: team.key,
  isLoading: false,
  permissions: getTeamPermissions({ teamRole: "MEMBER" }),
};

it("keeps team owner and creator text compact and handles missing users", () => {
  const owner = {
    firstName: "Maya",
    lastName: "Reyes",
    email: "maya@example.com",
  };
  const { rerender } = render(
    <TeamHeader {...props} team={{ ...team, owner, createdBy: owner }} />,
  );
  expect(screen.getByText("MR")).toBeVisible();
  expect(screen.getByText("Maya Reyes")).toHaveClass("truncate");
  expect(screen.getByText(owner.email)).toHaveClass("truncate");
  expect(screen.getByText("by Maya Reyes")).toHaveClass("truncate");

  rerender(<TeamHeader {...props} team={team} />);
  expect(screen.getByText("Creator unset")).toBeVisible();
  expect(screen.getByText("?")).toBeVisible();
  expect(screen.queryByText(owner.email)).not.toBeInTheDocument();
});
