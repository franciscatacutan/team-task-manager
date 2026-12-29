import { TASK_PRIORITIES } from "../constants/taskPriority.constants";
import { z } from "zod";

export const TASK_DATE_ORDER_ERROR =
  "Due date must be on or after the start date.";

export function hasValidTaskDateOrder(start: string, due: string) {
  return start <= due;
}

export const createTaskSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name is required")
      .refine(
        (value) => value.length <= 100,
        "Name must be at most 100 characters",
      ),
    description: z
      .string()
      .max(2000, "Description must be at most 2000 characters")
      .optional(),

    priority: z.enum(TASK_PRIORITIES),

    assigneeId: z.uuid("Select a valid assignee"),
    supportId: z.uuid("Select a valid support user").optional(),

    plannedStartDate: z.iso.date({
      error: "Start date is required and must be valid",
    }),
    plannedDueDate: z.iso.date({
      error: "Due date is required and must be valid",
    }),
  })
  .refine((data) => !data.supportId || data.supportId !== data.assigneeId, {
    message: "Support cannot be the same as assignee",
    path: ["supportId"],
  })
  .refine(
    (data) => {
      if (!data.plannedStartDate || !data.plannedDueDate) return true;

      return hasValidTaskDateOrder(data.plannedStartDate, data.plannedDueDate);
    },
    {
      message: TASK_DATE_ORDER_ERROR,
      path: ["plannedDueDate"],
    },
  );

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
