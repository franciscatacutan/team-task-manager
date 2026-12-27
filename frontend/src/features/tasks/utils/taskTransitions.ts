import type { TaskStatus } from "../constants/taskStatus.constants";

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
