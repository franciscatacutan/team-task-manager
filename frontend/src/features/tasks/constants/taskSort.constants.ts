import { BASE_SORT_OPTIONS } from "@/common/constants/sort.constants";
import type { SortField } from "@/common/types/sort.types";

export const TASK_LIST_SORT_OPTIONS: { label: string; value: SortField }[] = [
  ...BASE_SORT_OPTIONS,
  { label: "Task #", value: "taskNumber" },
  { label: "Priority", value: "priority" },
  { label: "Status", value: "status" },
  { label: "Assignee", value: "assignee" },
  { label: "Support", value: "support" },
  { label: "Start date", value: "plannedStartDate" },
  { label: "Due date", value: "plannedDueDate" },
];
