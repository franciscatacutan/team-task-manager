import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import MembersView from "./MembersView";
import { useTeamMe } from "../hooks/useTeamMe";
import { getUserFromToken } from "@/features/users/api/userApi";

const workspace = vi.hoisted(() => ({
  team: { key: "TEAM-A", deletedAt: null as string | null },
}));
vi.mock("@/features/auth/hooks/useAuth", () => ({
  useAuth: () => ({ user: { id: "viewer", role: "USER" } }),
}));
vi.mock("react-router", () => ({
  useParams: () => ({ teamKey: "TEAM-A" }),
  useOutletContext: () => workspace,
}));
vi.mock("../hooks/useTeamMe", () => ({ useTeamMe: vi.fn() }));
vi.mock("@/features/users/api/userApi", () => ({ getUserFromToken: vi.fn() }));
vi.mock("../hooks/useTeamMembers", () => ({
  useTeamMembers: () => ({
    data: { content: [], totalPages: 0, totalElements: 0 },
  }),
}));
vi.mock("./MembersList", () => ({
  default: () => <div>Member directory</div>,
}));
vi.mock("./MembersToolbar", () => ({ default: () => null }));
vi.mock("./AddMembersModal", () => ({ default: () => null }));
vi.mock("./RemoveMultiMemberModal", () => ({ default: () => null }));
vi.mock("./TransferOwnershipModal", () => ({ default: () => null }));

describe("members page global viewing and recovery actions", () => {
  beforeEach(() => {
    workspace.team.deletedAt = null;
  });

  it("shows the member directory to a nonmember global admin without edit actions", () => {
    vi.mocked(getUserFromToken).mockReturnValue({
      role: "ADMIN",
      exp: 9999999999,
      sub: "admin@example.test",
    });
    vi.mocked(useTeamMe).mockReturnValue({
      data: { userId: "admin", role: null },
    } as ReturnType<typeof useTeamMe>);
    render(<MembersView />);
    expect(screen.getByText("Member directory")).toBeInTheDocument();
    expect(
      screen.getByText("View team members and their roles."),
    ).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "Pending invites" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Manage" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Add members" }),
    ).not.toBeInTheDocument();
  });

  it("offers ownership recovery to a nonmember super admin without general membership actions", async () => {
    vi.mocked(getUserFromToken).mockReturnValue({
      role: "SUPER_ADMIN",
      exp: 9999999999,
      sub: "super@example.test",
    });
    vi.mocked(useTeamMe).mockReturnValue({
      data: { userId: "super", role: null },
    } as ReturnType<typeof useTeamMe>);
    render(<MembersView />);
    expect(screen.getByText("Member directory")).toBeInTheDocument();
    expect(
      screen.getByText("View team members or transfer ownership."),
    ).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "Pending invites" }),
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", { name: "Add members" }),
    ).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Manage" }));
    expect(
      screen.getByRole("menuitem", { name: "Transfer ownership" }),
    ).toBeVisible();
    expect(
      screen.queryByRole("menuitem", { name: "Remove members" }),
    ).not.toBeInTheDocument();
  });

  it.each([
    ["MEMBER", "View team members and their roles."],
    ["ADMIN", "Add or remove team members."],
  ] as const)("describes the actions available to a team %s", (role, copy) => {
    vi.mocked(getUserFromToken).mockReturnValue({
      role: "USER",
      exp: 9999999999,
      sub: "viewer@example.test",
    });
    vi.mocked(useTeamMe).mockReturnValue({
      data: { userId: "viewer", role },
    } as ReturnType<typeof useTeamMe>);
    render(<MembersView />);
    expect(screen.getByText(copy)).toBeVisible();
  });

  it("shows owner controls to an owner without a global admin role", async () => {
    vi.mocked(getUserFromToken).mockReturnValue({
      role: "USER",
      exp: 9999999999,
      sub: "owner@example.test",
    });
    vi.mocked(useTeamMe).mockReturnValue({
      data: { userId: "owner", role: "OWNER" },
    } as ReturnType<typeof useTeamMe>);
    render(<MembersView />);

    expect(
      screen.getByText("Manage team members and their roles."),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Pending invites" }),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Add members" }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Manage" }));
    expect(
      screen.getByRole("menuitem", { name: "Transfer ownership" }),
    ).toBeVisible();
    expect(
      screen.getByRole("menuitem", { name: "Remove members" }),
    ).toBeInTheDocument();
  });

  it("does not offer recovery on an archived team", () => {
    workspace.team.deletedAt = "2026-11-03T00:00:00Z";
    vi.mocked(getUserFromToken).mockReturnValue({
      role: "SUPER_ADMIN",
      exp: 9999999999,
      sub: "super@example.test",
    });
    vi.mocked(useTeamMe).mockReturnValue({
      data: { userId: "super", role: null },
    } as ReturnType<typeof useTeamMe>);
    render(<MembersView />);
    expect(screen.getByText("Member directory")).toBeInTheDocument();
    expect(
      screen.getByText("View team members and their roles."),
    ).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "Pending invites" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Manage" }),
    ).not.toBeInTheDocument();
  });
});
