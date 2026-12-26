import { BASE_SORT_OPTIONS } from "@/common/constants/sort.constants";
import type { SortField } from "@/common/types/sort.types";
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

export const PROJECT_LIST_SORT_OPTIONS: { label: string; value: SortField }[] =
  [
    ...BASE_SORT_OPTIONS,
    { label: "Owner", value: "owner" },
    { label: "Created By", value: "createdBy" },
    { label: "Planned Start Date", value: "plannedStartDate" },
    { label: "Planned Due Date", value: "plannedDueDate" },
  ];
