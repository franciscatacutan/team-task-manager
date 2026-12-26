import { BASE_SORT_OPTIONS } from "@/common/constants/sort.constants";
import type { SortField } from "@/common/types/sort.types";

export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "ON_HOLD"
  | "DONE"
  | "CANCELLED"
  | "DELETED";

/*
 Transition rule:
 - Once a task leaves TODO, it cannot go back to TODO
 - DONE can reopen to IN_REVIEW or ON_HOLD; CANCELLED is terminal
 - DELETED is accepted for old records only and is never a transition target
*/

export const allowedTransitions: Record<TaskStatus, TaskStatus[]> = {
  TODO: ["IN_PROGRESS", "IN_REVIEW", "ON_HOLD", "DONE", "CANCELLED"],

  IN_PROGRESS: ["IN_REVIEW", "ON_HOLD", "DONE", "CANCELLED"],

  IN_REVIEW: ["IN_PROGRESS", "ON_HOLD", "DONE", "CANCELLED"],

  ON_HOLD: ["IN_PROGRESS", "IN_REVIEW", "DONE", "CANCELLED"],

  DONE: ["IN_REVIEW", "ON_HOLD"],

  CANCELLED: [],
  DELETED: [],
};

export function canTransition(current: TaskStatus, next: TaskStatus) {
  return allowedTransitions[current]?.includes(next);
}

export function isTaskStatus(value: string): value is TaskStatus {
  return [
    "TODO",
    "IN_PROGRESS",
    "IN_REVIEW",
    "ON_HOLD",
    "DONE",
    "CANCELLED",
    "DELETED",
  ].includes(value);
}

export const TaskStatusLabel: Record<TaskStatus, string> = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  IN_REVIEW: "In Review",
  ON_HOLD: "On Hold",
  DONE: "Done",
  CANCELLED: "Cancelled",
  DELETED: "Previous status unavailable",
};

export const TaskStatusStyles: Record<TaskStatus, string> = {
  DELETED: "status-label text-quiet",
  TODO: "status-label text-quiet",
  IN_PROGRESS: "status-label text-info",
  IN_REVIEW: "status-label text-review",
  ON_HOLD: "status-label text-warning",
  DONE: "status-label text-success",
  CANCELLED: "status-label text-danger",
};

export const TASK_LIST_SORT_OPTIONS: { label: string; value: SortField }[] = [
  ...BASE_SORT_OPTIONS,
  { label: "Name", value: "name" },
  { label: "Priority", value: "priority" },
  { label: "Status", value: "status" },
  { label: "Assignee", value: "assignee" },
  { label: "Support", value: "support" },
  { label: "Planned Start Date", value: "plannedStartDate" },
  { label: "Planned Due Date", value: "plannedDueDate" },
];
