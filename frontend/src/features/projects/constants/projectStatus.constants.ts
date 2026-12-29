import type { ProjectStatus } from "../types/project.types";

export const PROJECT_STATUSES: ProjectStatus[] = [
  "ACTIVE",
  "ON_HOLD",
  "COMPLETED",
];

export const ProjectStatusStyles: Record<ProjectStatus, string> = {
  ACTIVE: "status-label text-success",
  ON_HOLD: "status-label text-warning",
  COMPLETED: "status-label text-info",
  DELETED: "status-label text-quiet",
};

export const ProjectStatusLabel: Record<ProjectStatus, string> = {
  ACTIVE: "Active",
  ON_HOLD: "On Hold",
  COMPLETED: "Completed",
  DELETED: "Previous status unavailable",
};

export function isProjectStatus(value: string): value is ProjectStatus {
  return PROJECT_STATUSES.includes(value as ProjectStatus);
}
