import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import {
  seed,
  visitor,
  people,
  member,
  newProject,
  newTeam,
  record,
  type DemoTeam,
} from "./seed";
import {
  work,
  page,
  insights,
  visible,
  overdue,
  open,
  type Params,
} from "./queries";
import type { Task } from "@/features/tasks/types/task.types";
import type { AddMembersInput } from "@/features/teams/types/team.types";
import {
  hasValidTaskDateOrder,
  TASK_DATE_ORDER_ERROR,
} from "@/features/tasks/types/createTaskSchema";
import { canTransition } from "@/features/tasks/utils/taskTransitions";

const storageKey = "ttm:portfolio:v1";
function load() {
  try {
    const raw = sessionStorage.getItem(storageKey);
    if (raw) {
      const saved: DemoTeam[] = JSON.parse(raw);
      if (
        Array.isArray(saved) &&
        saved.length &&
        saved.every(
          (t) =>
            Array.isArray(t.projects) &&
            Array.isArray(t.events) &&
            Array.isArray(t.members),
        )
      )
        return saved;
    }
  } catch {
    /* Storage may be disabled. */
  }
  return seed();
}
let teams = load();
function save() {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(teams));
  } catch {
    /* Keep the in-memory workspace. */
  }
}
export function resetDemo() {
  teams = seed();
  save();
}
export async function refreshAuthSession() {
  throw new Error("No session in demo mode");
}
function dispatch(config: InternalAxiosRequestConfig) {
  const { method = "get", url = "" } = config;
  const q: Params = config.params ?? {};
  const data =
    typeof config.data === "string"
      ? JSON.parse(config.data)
      : (config.data ?? {});
  const [, root, key, area, code, section, number, action, id] = url.split("/");
  const now = new Date().toISOString();
  function fail(
    detail = "Unavailable in the demo",
    status = 404,
    extra = {},
  ): never {
    throw new AxiosError(detail, "ERR_BAD_REQUEST", config, undefined, {
      config,
      data: { detail, message: detail, ...extra },
      headers: {},
      status,
      statusText: detail,
    });
  }
  const get = method === "get",
    post = method === "post",
    patch = method === "patch",
    remove = method === "delete";
  if (root === "my-work" && get) return work(teams, q);
  if (root === "users" && get)
    return key
      ? (people.find((p) => p.id === key || key === "me") ?? fail())
      : page(people, q);
  if (root !== "teams") return fail();
  if (!key) {
    if (get)
      return page(
        teams.filter(
          (t) =>
            visible(t, q) &&
            (!q.memberId || t.members.some((m) => m.id === q.memberId)),
        ),
        q,
      );
    if (!post) return fail();
    const team = newTeam(
      "TEAM" + (teams.length + 1),
      data.name,
      data.description,
    );
    teams.unshift(team);
    record(team, "TEAM_CREATED", "Created " + team.name);
    return team;
  }
  const team = teams.find((t) => t.key === key) ?? fail();
  const findMember = (id: string) =>
    team.members.find((m) => m.id === id) ?? fail("Unknown member");
  const person = (id: string) =>
    people.find((p) => p.id === id) ?? fail("Unknown user");
  if (!get && team.deletedAt) return fail();
  if (!area) {
    if (get) return team;
    if (remove)
      Object.assign(team, {
        isDeleted: true,
        deletedAt: now,
        deletedBy: visitor,
      });
    else if (patch) Object.assign(team, data, { updatedAt: now });
    else return fail();
    record(
      team,
      remove ? "TEAM_DELETED" : "TEAM_UPDATED",
      (remove ? "Archived " : "Updated ") + team.name,
    );
    return team;
  }
  if (area === "me" && get)
    return { userId: visitor.id, role: findMember(visitor.id).teamRole };
  if (area === "activities" && get) return page(team.events, q);
  if (area === "insights" && get) return insights(team, undefined, code, q);
  if (area === "available-users" && get)
    return page(
      people.filter((p) => !team.members.some((m) => m.id === p.id)),
      q,
    );
  if (area === "transfer" && patch) {
    const owner = findMember(code);
    findMember(visitor.id).teamRole = "ADMIN";
    owner.teamRole = "OWNER";
    team.owner = person(code);
    record(
      team,
      "TEAM_OWNERSHIP_TRANSFERRED",
      "Transferred ownership to " + owner.firstName,
    );
    return owner;
  }
  if (area === "members") {
    if (get)
      return page(
        team.members.filter(
          (m) => !q.role?.length || q.role.includes(m.teamRole ?? ""),
        ),
        q,
      );
    if (post) {
      const success = (data as AddMembersInput).members.map((m) =>
        member(person(m.userId), m.role),
      );
      team.members.push(...success);
      record(
        team,
        "TEAM_MEMBER_ADDED",
        "Added " + success.map((m) => m.firstName).join(", "),
      );
      return { success, failed: [] };
    }
    if (remove) {
      if (
        data.userIds.includes(visitor.id) ||
        data.userIds.includes(team.owner?.id)
      )
        return fail("Cannot remove the owner or demo visitor", 409);
      team.members = team.members.filter((m) => !data.userIds.includes(m.id));
      record(team, "TEAM_MEMBER_REMOVED", "Removed members");
      return { success: data.userIds, failed: [] };
    }
    if (patch && section === "role") {
      const item = findMember(code);
      item.teamRole = data.role;
      record(
        team,
        "TEAM_MEMBER_ROLE_CHANGED",
        "Changed role for " + item.firstName,
      );
      return item;
    }
  }
  if (area !== "projects") return fail();
  if (!code) {
    if (get)
      return page(
        team.projects.filter(
          (p) =>
            visible(p, q) &&
            (!q.status?.length || (q.status as string[]).includes(p.status)),
        ),
        q,
      );
    if (!post) return fail();
    const project = newProject(
      key,
      "PROJ" + (team.projects.length + 1),
      data.name,
      data.description,
    );
    project.plannedDueDay = project.plannedDueDate = data.plannedDueDate;
    team.projects.unshift(project);
    record(team, "PROJECT_CREATED", "Created " + project.name, project);
    return project;
  }
  const project = team.projects.find((p) => p.key === code) ?? fail();
  if (!get && project.deletedAt) return fail();
  if (!section || section === "status") {
    if (get) return project;
    if (remove)
      Object.assign(project, {
        deleted: true,
        deletedAt: now,
        deletedBy: visitor,
        readOnly: true,
      });
    else if (patch) {
      if (section === "status") {
        const openTaskCount = project.tasks.filter(
          (t) => !t.deletedAt && open(t),
        ).length;
        if (
          data.status === "COMPLETED" &&
          openTaskCount &&
          data.confirmedOpenTaskCount !== openTaskCount
        )
          fail("Confirm completion", 409, {
            type: "urn:ttm:project-completion-confirmation-required",
            openTaskCount,
          });
        project.status = data.status;
        project.actualCompletionDate =
          data.status === "COMPLETED" ? now : undefined;
      } else Object.assign(project, data);
      project.plannedDueDay = project.plannedDueDate?.slice(0, 10);
      project.updatedAt = now;
    } else return fail();
    record(
      team,
      remove
        ? "PROJECT_DELETED"
        : section
          ? "PROJECT_STATUS_CHANGED"
          : "PROJECT_UPDATED",
      (remove ? "Archived " : "Updated ") + project.name,
      project,
    );
    return project;
  }
  const events = team.events.filter((e) => e.project?.key === code);
  if (section === "activities" && get) return page(events, q);
  if (section === "insights" && get) return insights(team, project, number, q);
  if (section !== "tasks") return fail();
  if (number === "assignees" && get) return page(team.members, q);
  function validateTaskDates(task?: Task) {
    const start = data.plannedStartDate ?? task?.plannedStartDay;
    const due = data.plannedDueDate ?? task?.plannedDueDay;
    if (start && due && !hasValidTaskDateOrder(start, due))
      fail(TASK_DATE_ORDER_ERROR, 409);
  }
  if (!number) {
    if (get)
      return page(
        project.tasks.filter(
          (t) =>
            visible(t, q) &&
            (!q.status?.length || q.status.includes(t.status)) &&
            (!q.priority?.length || q.priority.includes(t.priority)) &&
            (!q.assigneeId || q.assigneeId === t.assignedUser?.id) &&
            (!q.overdue || overdue(t)),
        ),
        q,
      );
    if (!post) return fail();
    validateTaskDates();
    const task: Task = {
      ...data,
      taskNumber: project.tasks.length + 1,
      status: "TODO",
      assignedUser: person(data.assigneeId),
      supportUser: data.supportId ? person(data.supportId) : null,
      createdAt: now,
      updatedAt: now,
      plannedStartDay: data.plannedStartDate,
      plannedDueDay: data.plannedDueDate,
    };
    project.tasks.unshift(task);
    record(team, "TASK_CREATED", "Created " + task.name, project, task);
    return task;
  }
  const task =
    project.tasks.find((t) => t.taskNumber === Number(number)) ?? fail();
  if (get && !action) return task;
  if (get && action === "activities")
    return page(
      events.filter((e) => e.task?.taskNumber === task.taskNumber),
      q,
    );
  if (task.deletedAt) return fail();
  if (post && action === "activities")
    return record(team, "TASK_COMMENTED", data.message, project, task);
  if (remove && !action)
    Object.assign(task, { deletedAt: now, deletedBy: visitor, readOnly: true });
  else if (patch && !action) {
    validateTaskDates(task);
    Object.assign(task, data);
    task.plannedStartDay = task.plannedStartDate?.slice(0, 10);
    task.plannedDueDay = task.plannedDueDate?.slice(0, 10);
  } else if (patch && action === "status") {
    if (!canTransition(task.status, data.status)) fail("Invalid status", 409);
    task.status = data.status;
    task.actualStartDate ??= now;
    task.actualCompletionDate = data.status === "DONE" ? now : null;
  } else if (patch && action === "assignee") task.assignedUser = person(id);
  else if (action === "support" && (patch || remove))
    task.supportUser = remove ? null : person(id);
  else return fail();
  task.updatedAt = now;
  record(
    team,
    action === "status"
      ? "TASK_STATUS_CHANGED"
      : action === "assignee"
        ? "TASK_ASSIGNEE_CHANGED"
        : action === "support"
          ? remove
            ? "TASK_SUPPORT_REMOVED"
            : "TASK_SUPPORT_CHANGED"
          : remove
            ? "TASK_DELETED"
            : "TASK_UPDATED",
    (task.deletedAt ? "Archived " : "Updated ") + task.name,
    project,
    task,
  );
  return task;
}

// A custom adapter handles every request. Unknown endpoints never fall back to HTTP.
export const apiClient = axios.create({
  adapter: async (config) => {
    const data = structuredClone(dispatch(config));
    if (config.method !== "get") save();
    return { data, config, headers: {}, status: 200, statusText: "OK" };
  },
});
