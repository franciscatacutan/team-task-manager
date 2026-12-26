export const TASK_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];
export function isTaskPriority(value: string): value is TaskPriority {
  return TASK_PRIORITIES.some((priority) => priority === value);
}

export const TASK_PRIORITY_LABEL: Record<TaskPriority, string> = {
  CRITICAL: "Critical",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};

export const TASK_PRIORITY_STYLES: Record<TaskPriority, string> = {
  CRITICAL: "priority-label text-urgent font-bold",
  HIGH: "priority-label text-danger",
  MEDIUM: "priority-label text-warning",
  LOW: "priority-label text-quiet",
};

export const TASK_PRIORITY_ORDER: TaskPriority[] = [
  "CRITICAL",
  "HIGH",
  "MEDIUM",
  "LOW",
];
