export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "ON_HOLD"
  | "DONE"
  | "CANCELLED"
  | "DELETED";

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
