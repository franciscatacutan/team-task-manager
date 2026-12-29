import type { Task, TaskQueryParams } from "@/features/tasks/types/task.types";
import type { TeamInsights } from "@/features/teams/types/teamInsights.types";
import type { ProjectInsights } from "@/features/projects/types/projectInsights.types";
import { day, type DemoProject, type DemoTeam, visitor } from "./seed";
import { TASK_PRIORITIES } from "@/features/tasks/constants/taskPriority.constants";

export type Params = Omit<TaskQueryParams, "deletedFilter" | "sort"> &
  Partial<Pick<TaskQueryParams, "deletedFilter">> & {
    sort?: string | string[];
    role?: string[];
    includeClosed?: boolean;
    memberId?: string;
    all?: boolean;
  };
export const open = (t: Task) =>
  !["DONE", "CANCELLED", "DELETED"].includes(t.status);
export const overdue = (t: Task) =>
  open(t) && !!t.plannedDueDay && t.plannedDueDay < day();
export function visible(t: { deletedAt?: string | null }, q: Params) {
  return (
    q.deletedFilter === "ALL" ||
    Boolean(t.deletedAt) === (q.deletedFilter === "DELETED")
  );
}
export function page<T extends object>(rows: T[], q: Params) {
  const { search = "" } = q;
  const items = rows.filter((r) =>
    [
      "name",
      "description",
      "firstName",
      "lastName",
      "email",
      "message",
      "summary",
      "taskNumber",
    ]
      .map((key) => Reflect.get(r, key))
      .join(" ")
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );
  const sort = Array.isArray(q.sort) ? q.sort[0] : q.sort;
  if (sort) {
    const [key, dir] = sort.split(",");
    function value(item: T) {
      const val: unknown = Reflect.get(
        item,
        (
          {
            assignee: "assignedUser",
            support: "supportUser",
            role: "teamRole",
            "user.lastName": "lastName",
            "user.email": "email",
          } as Record<string, string>
        )[key] ?? key,
      );
      if (key === "priority")
        return String(TASK_PRIORITIES.findIndex((p) => p === val));
      return String(
        val && typeof val === "object" && "firstName" in val
          ? val.firstName
          : (val ?? ""),
      );
    }
    items.sort(
      (a, b) =>
        value(a).localeCompare(value(b), undefined, { numeric: true }) *
        (dir === "desc" ? -1 : 1),
    );
  }
  const page = q.all ? 0 : (q.page ?? 0);
  const size = q.all ? items.length : (q.size ?? 20);
  return {
    content: q.all ? items : items.slice(page * size, (page + 1) * size),
    page,
    size,
    totalElements: items.length,
    totalPages: q.all ? 1 : Math.ceil(items.length / size),
    first: page === 0,
    last: (page + 1) * size >= items.length,
  };
}
export function work(teams: DemoTeam[], q: Params) {
  return page(
    teams
      .filter((t) => !t.deletedAt)
      .flatMap((t) =>
        t.projects
          .filter((p) => !p.deletedAt)
          .flatMap((p) =>
            p.tasks
              .filter(
                (task) =>
                  !task.deletedAt &&
                  (q.includeClosed || open(task)) &&
                  [task.assignedUser?.id, task.supportUser?.id].includes(
                    visitor.id,
                  ),
              )
              .map((task) => ({
                ...task,
                teamKey: t.key,
                teamName: t.name,
                projectKey: p.key,
                projectName: p.name,
                assigned: task.assignedUser?.id === visitor.id,
              })),
          ),
      ),
    q,
  );
}
export function insights(
  team: DemoTeam,
  project: DemoProject | undefined,
  section: string,
  q: Params,
) {
  const projects = (project ? [project] : team.projects).filter(
    (p) => !p.deletedAt,
  );
  const events = team.events.filter(
    (e) => !project || e.project?.key === project.key,
  );
  const list = projects.flatMap((p) =>
    p.tasks
      .filter((t) => !t.deletedAt)
      .map((t) => ({ ...t, projectKey: p.key, projectName: p.name })),
  );
  if (section === "overdue-tasks") return page(list.filter(overdue), q);
  if (section === "system-events") return page([], q);
  if (section === "audit-logs")
    return page(
      events.map((e) => ({
        id: e.id,
        teamId: team.key,
        projectId: e.project?.key ?? null,
        taskId: null,
        entityType: e.type.split("_")[0],
        entityId: e.id,
        action: e.type,
        eventType: e.type,
        actor: e.user,
        summary: e.message,
        metadata: e.details,
        occurredAt: e.createdAt,
      })),
      q,
    );
  const week = Date.now() - 7 * 86400000;
  const count = (s: string) => list.filter((t) => t.status === s).length;
  const done = list.filter((t) => t.status === "DONE");
  const late = list.filter(overdue).length;
  const recent = events.filter((e) => Date.parse(e.createdAt) >= week).length;
  const common = {
    teamId: team.key,
    generatedAt: new Date().toISOString(),
    tasks: {
      total: list.length,
      todo: count("TODO"),
      inProgress: count("IN_PROGRESS"),
      inReview: count("IN_REVIEW"),
      onHold: count("ON_HOLD"),
      done: done.length,
      cancelled: count("CANCELLED"),
      overdue: late,
      highPriority: list.filter((t) => t.priority === "HIGH").length,
      criticalPriority: list.filter((t) => t.priority === "CRITICAL").length,
    },
    flow: {
      completedLast7Days: done.filter(
        (t) => Date.parse(t.actualCompletionDate ?? "") >= week,
      ).length,
      completionRatePercent: (100 * done.length) / (list.length || 1),
      averageCycleTimeHours:
        done.reduce(
          (sum, t) =>
            sum +
            Date.parse(t.actualCompletionDate!) -
            Date.parse(t.actualStartDate!),
          0,
        ) /
        (done.length || 1) /
        3600000,
    },
    activity: {
      activityEventsLast7Days: recent,
      auditEventsLast7Days: recent,
      systemEventsLast7Days: 0,
    },
  };
  if (project) {
    const daysUntilDue = project.plannedDueDay
      ? (Date.parse(project.plannedDueDay) - Date.parse(day())) / 86400000
      : 0;
    return {
      ...common,
      projectId: project.key,
      status: project.status,
      plannedDueDay: project.plannedDueDay,
      plannedDueDate: project.plannedDueDate,
      actualCompletionDate: project.actualCompletionDate,
      health: {
        daysUntilDue,
        overdue: daysUntilDue < 0 && project.status !== "COMPLETED",
        completedOnTime:
          !!project.actualCompletionDate &&
          project.actualCompletionDate.slice(0, 10) <=
            (project.plannedDueDay ?? ""),
      },
    } satisfies ProjectInsights;
  }
  const completed = projects.filter((p) => p.status === "COMPLETED");
  const total = team.members.length;
  const role = (r: string) =>
    team.members.filter((m) => m.teamRole === r).length;
  const active = projects.filter((p) => p.status === "ACTIVE").length;
  const openTasks = list.filter(open).length;
  return {
    ...common,
    membership: {
      total,
      owners: role("OWNER"),
      admins: role("ADMIN"),
      members: role("MEMBER"),
    },
    projects: {
      total: projects.length,
      active,
      onHold: projects.filter((p) => p.status === "ON_HOLD").length,
      completed: completed.length,
      completedLast7Days: completed.filter(
        (p) => Date.parse(p.actualCompletionDate ?? "") >= week,
      ).length,
      completionRatePercent: (100 * completed.length) / (projects.length || 1),
    },
    health: {
      openTasks,
      overdueTasks: late,
      openTasksPerMember: openTasks / total,
      activeProjectsPerMember: active / total,
    },
  } satisfies TeamInsights;
}
