import type { User } from "@/features/users/types/user.types";
import type { Team, TeamMember } from "@/features/teams/types/team.types";
import type { Project } from "@/features/projects/types/project.types";
import type { Task } from "@/features/tasks/types/task.types";
import type {
  ActivityRecord,
  ActivityType,
} from "@/common/types/activity.types";

export const people: User[] = [
  "Avery Chen",
  "Maya Reyes",
  "Sam Brooks",
  "Kai Garcia",
  "Nina Patel",
  "Leo Park",
].map((name, i) => {
  const [firstName, lastName] = name.split(" ");
  return {
    id: "10000000-0000-4000-8000-00000000000" + i,
    firstName,
    lastName,
    email: firstName.toLowerCase() + "@example.com",
    role: "USER",
  };
});
export const visitor = people[0];
export type DemoProject = Project & { tasks: Task[] };
export type DemoTeam = Team & {
  projects: DemoProject[];
  members: TeamMember[];
  events: ActivityRecord[];
};

export function day(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function record(
  team: DemoTeam,
  type: ActivityType,
  message: string,
  project?: DemoProject,
  task?: Task,
  user = visitor,
  createdAt = new Date().toISOString(),
) {
  const event: ActivityRecord = {
    id: crypto.randomUUID(),
    type,
    message,
    user,
    createdAt,
    details: { fields: [], from: null, to: null, target: null },
    project: project && { key: project.key, name: project.name },
    task: task && { taskNumber: task.taskNumber, name: task.name },
    targetPath:
      "/teams/" +
      team.key +
      (project ? "/projects/" + project.key : "") +
      (task ? "/tasks/" + task.taskNumber : ""),
  };
  team.events.unshift(event);
  team.lastActivityAt = createdAt;
  if (project) project.lastActivityAt = createdAt;
  if (task) task.lastActivityAt = createdAt;
  return event;
}
export function member(
  user: User,
  teamRole: TeamMember["teamRole"],
): TeamMember {
  return {
    ...user,
    globalRole: user.role,
    teamRole,
    joinedAt: new Date().toISOString(),
  };
}
export function newTeam(
  key: string,
  name: string,
  description: string,
  createdAt = new Date().toISOString(),
): DemoTeam {
  return {
    key,
    name,
    description,
    createdAt,
    updatedAt: createdAt,
    lastActivityAt: createdAt,
    owner: visitor,
    createdBy: visitor,
    projects: [],
    events: [],
    members: [member(visitor, "OWNER")],
  };
}
export function newProject(
  teamKey: string,
  key: string,
  name: string,
  description: string,
  createdAt = new Date().toISOString(),
): DemoProject {
  return {
    key,
    teamKey,
    name,
    description,
    createdAt,
    updatedAt: createdAt,
    lastActivityAt: createdAt,
    status: "ACTIVE",
    createdBy: visitor,
    owner: visitor,
    tasks: [],
  };
}
export function seed() {
  const start = day(-12) + "T09:00:00Z";
  const product = newTeam(
    "STUDIO",
    "Product Studio",
    "Design, engineering and research for the Atlas travel planner.",
    start,
  );
  const growth = newTeam(
    "GROWTH",
    "Growth & Partnerships",
    "Community events, product launches and partner programs.",
    start,
  );
  function populate(
    team: DemoTeam,
    key: string,
    name: string,
    description: string,
    items: [string, Task["status"], Task["priority"], number, number, string][],
  ) {
    const project = newProject(team.key, key, name, description, start);
    project.plannedDueDay = day(14);
    project.plannedDueDate = project.plannedDueDay + "T12:00:00Z";
    team.projects.push(project);
    items.forEach(
      ([name, status, priority, person, due, description], index) => {
        const updatedAt = new Date(
          Date.now() - (items.length - index) * 3600000,
        ).toISOString();
        const task: Task = {
          taskNumber: index + 1,
          name,
          description,
          status,
          priority,
          assignedUser: people[person],
          createdAt: start,
          updatedAt,
          lastActivityAt: updatedAt,
          plannedStartDay: day(-7),
          plannedStartDate: day(-7) + "T09:00:00Z",
          plannedDueDay: day(due),
          plannedDueDate: day(due) + "T12:00:00Z",
          actualStartDate: status === "TODO" ? null : day(-5) + "T09:00:00Z",
          actualCompletionDate: status === "DONE" ? updatedAt : null,
        };
        project.tasks.push(task);
        record(
          team,
          "TASK_CREATED",
          "Created " + name,
          project,
          task,
          people[person],
          start,
        );
      },
    );
    const task = project.tasks[0];
    task.supportUser = people[2];
    record(
      team,
      "TASK_COMMENTED",
      "The first draft is ready. Can you check the mobile version before our afternoon review?",
      project,
      task,
      people[2],
    );
  }
  for (const team of [product, growth]) {
    team.members.push(
      member(people[1], "ADMIN"),
      member(people[2], "MEMBER"),
      member(people[3], "MEMBER"),
    );
    for (const m of team.members) m.joinedAt = start;
  }
  populate(
    product,
    "ATLAS",
    "Atlas mobile launch",
    "Help travelers plan and share their first trip.",
    [
      [
        "Simplify the trip planner",
        "IN_PROGRESS",
        "HIGH",
        0,
        2,
        "Combine the date and destination steps. Keep the back button and saved selections working.",
      ],
      [
        "Check offline maps",
        "IN_REVIEW",
        "CRITICAL",
        1,
        -1,
        "Verify saved routes in airplane mode on both mobile platforms.",
      ],
      [
        "Write empty state copy",
        "TODO",
        "MEDIUM",
        2,
        4,
        "Give new travelers a clear next step when their itinerary is empty.",
      ],
      [
        "Review location permissions",
        "ON_HOLD",
        "HIGH",
        3,
        3,
        "Waiting for the updated wording from the privacy team.",
      ],
      [
        "Add city search",
        "DONE",
        "MEDIUM",
        0,
        1,
        "Show recently visited cities before the first search.",
      ],
      [
        "Test shared itineraries",
        "TODO",
        "LOW",
        0,
        6,
        "Check read-only links for signed-out guests.",
      ],
    ],
  );
  populate(
    product,
    "KIT",
    "Design system",
    "Reusable components and accessibility guidelines.",
    [
      [
        "Audit keyboard navigation",
        "IN_PROGRESS",
        "HIGH",
        0,
        -2,
        "Check focus order and visible focus rings on dialogs.",
      ],
      [
        "Publish color tokens",
        "DONE",
        "LOW",
        3,
        2,
        "Document both light and dark palettes.",
      ],
    ],
  );
  populate(
    growth,
    "SUMMIT",
    "Travel summit",
    "Plan our first community event.",
    [
      [
        "Build the speaker page",
        "IN_REVIEW",
        "MEDIUM",
        1,
        3,
        "Include bios and links to each session.",
      ],
      [
        "Confirm venue capacity",
        "TODO",
        "HIGH",
        0,
        5,
        "Reserve space for attendees and exhibitors.",
      ],
    ],
  );
  return [product, growth];
}
