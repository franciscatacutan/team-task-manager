import { beforeEach, expect, it, vi } from "vitest";
import { apiClient, resetDemo } from "./apiClients";
import { visitor, people } from "./seed";

const team = "/teams/STUDIO";
const project = team + "/projects/ATLAS";
const tasks = project + "/tasks";
beforeEach(resetDemo);
it("keeps new work, its status and comments consistent across views", async () => {
  const { data: task } = await apiClient.post(tasks, {
    name: "Test itinerary",
    assigneeId: visitor.id,
    priority: "HIGH",
    plannedStartDate: "2025-02-02",
    plannedDueDate: "2025-02-03",
  });
  const url = tasks + "/" + task.taskNumber;
  expect((await apiClient.get("/my-work")).data.content).toContainEqual(
    expect.objectContaining({ name: task.name, assigned: true }),
  );
  const summary = async () =>
    (await apiClient.get(project + "/insights/summary")).data.tasks;
  const before = await summary();
  await apiClient.patch(url + "/status", { status: "DONE" });
  expect((await summary()).done).toBe(before.done + 1);
  expect((await apiClient.get("/my-work")).data.content).not.toContainEqual(
    expect.objectContaining({ name: task.name }),
  );
  await apiClient.post(url + "/activities", { message: "Ready to review" });
  expect(
    (await apiClient.get(team + "/activities")).data.content[0].message,
  ).toBe("Ready to review");
  await apiClient.delete(url);
  expect(
    (await apiClient.get(tasks, { params: { deletedFilter: "DELETED" } })).data
      .content[0].name,
  ).toBe(task.name);
});
it("filters and paginates without modifying the original list", async () => {
  const params = { status: ["TODO"], size: 1, page: 1 };
  const { data } = await apiClient.get(tasks, { params });
  expect(data).toMatchObject({
    totalElements: 2,
    last: true,
    content: [{ status: "TODO" }],
  });
  expect((await apiClient.get(tasks)).data.content).toHaveLength(6);
});
it.each([
  ["user.lastName", ["Brooks", "Chen", "Garcia", "Reyes"]],
  ["user.email", ["Chen", "Garcia", "Reyes", "Brooks"]],
] as const)(
  "sorts demo members by %s in both directions",
  async (field, expected) => {
    const names = async (direction: string) => {
      const { data } = await apiClient.get(team + "/members", {
        params: { sort: field + "," + direction },
      });
      return data.content.map(
        (member: { lastName: string }) => member.lastName,
      );
    };
    expect(await names("asc")).toEqual(expected);
    expect(await names("desc")).toEqual([...expected].reverse());
  },
);

it("limits member updates to the selected team", async () => {
  const userId = people[4].id;
  await apiClient.post(team + "/members", {
    members: [{ userId, role: "MEMBER" }],
  });
  await apiClient.patch(team + "/members/" + userId + "/role", {
    role: "ADMIN",
  });
  expect(
    (await apiClient.get(team + "/members")).data.content.at(-1).teamRole,
  ).toBe("ADMIN");
  expect(
    (await apiClient.get("/teams/GROWTH/members")).data.totalElements,
  ).toBe(4);
});
it("rejects account writes locally", async () => {
  await expect(apiClient.patch("/users/me/email", {})).rejects.toMatchObject({
    response: { status: 404 },
  });
  await expect(apiClient.post(team + "/invitations", {})).rejects.toMatchObject(
    { response: { status: 404 } },
  );
});
it("restores the tab on reload and resets only demo data", async () => {
  sessionStorage.setItem("unrelated", "keep");
  await apiClient.patch(tasks + "/1", { name: "Local edit" });
  vi.resetModules();
  const reloaded = await import("./apiClients");
  expect((await reloaded.apiClient.get(tasks + "/1")).data.name).toBe(
    "Local edit",
  );
  reloaded.resetDemo();
  expect((await reloaded.apiClient.get(tasks + "/1")).data.name).toBe(
    "Simplify the trip planner",
  );
  expect(sessionStorage.getItem("unrelated")).toBe("keep");
  sessionStorage.removeItem("unrelated");
});
