import type { TaskPriority } from "../../features/tasks/constants/taskPriority.constants";
import { cn } from "../../lib/utils";
import {
  TASK_PRIORITY_LABEL,
  TASK_PRIORITY_STYLES,
} from "../../features/tasks/constants/taskPriority.constants";

interface Props {
  priority: TaskPriority;
  className?: string;
}

export default function PriorityBadge({ priority, className }: Props) {
  return (
    <span className={cn(TASK_PRIORITY_STYLES[priority], className)}>
      {TASK_PRIORITY_LABEL[priority]}
    </span>
  );
}
