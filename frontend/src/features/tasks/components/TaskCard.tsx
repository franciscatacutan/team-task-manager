import { getInitials } from "@/common/utils/getInitials";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import ArchiveBadge from "@/common/components/ArchiveBadge";
import PriorityBadge from "../../../common/components/PriorityBadge";
import { formatDate } from "../../../common/utils/dateFormatter";
import { Avatar, AvatarFallback } from "../../../components/ui/avatar";
import { Card, CardContent } from "../../../components/ui/card";
import { CalendarDays, CircleDashed, GripVertical } from "lucide-react";

import type { Task } from "../types/task.types";

interface Props {
  task: Task;
  onOpen?: (task: Task) => void;
  dragHandle?: ReactNode;
  movementActive?: boolean;
}

export default function TaskCard({
  task,
  onOpen,
  dragHandle,
  movementActive = false,
}: Props) {
  const start = task.plannedStartDay ?? task.plannedStartDate;
  const due = task.plannedDueDay ?? task.plannedDueDate;
  return (
    <Card
      className={cn(
        "group py-0 rounded-xl bg-card shadow-panel",
        movementActive && !onOpen && "bg-background",
        onOpen &&
          !movementActive &&
          "motion-safe:transition-[transform,box-shadow,border-color,background-color] motion-safe:duration-150 motion-safe:hover:-translate-y-0.5 hover:ring-primary/40 hover:shadow-raised",
      )}
    >
      <CardContent className="space-y-2 p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            {dragHandle ?? (
              <GripVertical
                aria-hidden="true"
                className="h-7 w-7 p-[7px] opacity-55"
              />
            )}
            <span className="rounded-full border border-border/70 bg-muted/30 px-2 py-0.5 font-medium">
              #{task.taskNumber}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <ArchiveBadge archived={Boolean(task.deletedAt || task.readOnly)} />
            <PriorityBadge priority={task.priority ?? "LOW"} />
          </div>
        </div>

        <div className="space-y-1.5">
          <h3 className="line-clamp-2 text-sm font-semibold leading-5 text-foreground">
            {onOpen ? (
              <button
                type="button"
                data-task-open={task.taskNumber}
                aria-label={`Open task #${task.taskNumber}: ${task.name}`}
                onClick={() => onOpen(task)}
                className="block w-full rounded-sm text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {task.name}
              </button>
            ) : (
              task.name
            )}
          </h3>

          {task.description && (
            <p className="line-clamp-2 text-[13px] leading-5 text-muted-foreground">
              {task.description}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
          {start && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3" /> Starts {formatDate(start)}
            </span>
          )}
          {due && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="size-3" /> Due {formatDate(due)}
            </span>
          )}
          {!start && !due && (
            <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-border/70 bg-muted/15 px-2.5 py-1">
              <CircleDashed className="h-3 w-3" />
              No schedule
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          {task.assignedUser && (
            <div className="flex min-w-0 items-center gap-2">
              <Avatar className="h-6 w-6 ring-1 ring-border/60">
                <AvatarFallback className="text-[10px]">
                  {getInitials(task.assignedUser)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">Assignee</div>
                <div className="truncate text-[12px] font-medium text-foreground">
                  {task.assignedUser.firstName} {task.assignedUser.lastName}
                </div>
              </div>
            </div>
          )}

          {task.supportUser && (
            <div className="flex min-w-0 items-center gap-2">
              <Avatar className="h-6 w-6 ring-1 ring-border/60">
                <AvatarFallback className="text-[10px]">
                  {getInitials(task.supportUser)}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0">
                <div className="text-xs text-muted-foreground">Support</div>
                <div className="truncate text-[12px] font-medium text-foreground">
                  {task.supportUser.firstName} {task.supportUser.lastName}
                </div>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
