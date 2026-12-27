import { useIsMobile } from "@/common/hooks/useIsMobile";
import CreateButton from "@/common/components/CreateButton";
import ArchiveBadge from "@/common/components/ArchiveBadge";
import { Link, useNavigate } from "react-router";
import { ArrowUpDown } from "lucide-react";

import type { Task } from "../types/task.types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { formatDate } from "../../../common/utils/dateFormatter";
import {
  TaskStatusLabel,
  TaskStatusStyles,
} from "../constants/taskStatus.constants";
import { SortHeader } from "@/common/components/toolbar/SortHeader";
import type { SortField } from "@/common/types/sort.types";
import {
  TASK_PRIORITY_LABEL,
  TASK_PRIORITY_STYLES,
} from "@/features/tasks/constants/taskPriority.constants";
import { Button } from "@/components/ui/button";

interface Props {
  tasks: Task[];
  isLoading?: boolean;
  teamKey: string;
  projectKey: string;
  onCreateTask?: () => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
  canCreateTask: boolean;

  sortField: SortField;
  sortOrder: "asc" | "desc";
  onSort: (field: SortField) => void;
}

const SORT_COLUMNS = [
  ["taskNumber", "Task #"],
  ["name", "Name"],
  ["priority", "Priority"],
  ["status", "Status"],
  ["assignee", "Assignee"],
  ["support", "Support"],
  ["plannedStartDate", "Start"],
  ["plannedDueDate", "Due"],
  ["createdAt", "Created"],
  ["lastActivityAt", "Last activity"],
];

export default function TaskList({
  tasks,
  isLoading,
  teamKey,
  projectKey,
  onCreateTask,
  onClearFilters,
  hasActiveFilters,
  canCreateTask,
  sortField,
  sortOrder,
  onSort,
}: Props) {
  const navigate = useNavigate();
  const mobile = useIsMobile();
  if (mobile && isLoading) return <p role="status">Loading tasks…</p>;
  if (mobile && tasks.length)
    return (
      <ul
        aria-label="Tasks"
        className="list-frame divide-y rounded-xl border bg-card shadow-panel"
      >
        {tasks.map((task) => (
          <li key={task.taskNumber}>
            <Link
              className="block space-y-2 p-3 hover:bg-accent/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
              to={
                "/teams/" +
                teamKey +
                "/projects/" +
                projectKey +
                "/tasks/" +
                task.taskNumber
              }
            >
              <div className="font-medium text-sm [overflow-wrap:anywhere]">
                <span className="text-muted-foreground">
                  #{task.taskNumber}{" "}
                </span>
                {task.name}{" "}
                <ArchiveBadge
                  archived={Boolean(task.deletedAt || task.readOnly)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className={TaskStatusStyles[task.status]}>
                  {TaskStatusLabel[task.status]}
                </span>
                <span className={TASK_PRIORITY_STYLES[task.priority]}>
                  {TASK_PRIORITY_LABEL[task.priority]}
                </span>
              </div>
              <div className="text-xs text-muted-foreground [overflow-wrap:anywhere]">
                {task.assignedUser
                  ? [
                      task.assignedUser.firstName,
                      task.assignedUser.lastName,
                    ].join(" ")
                  : "Unassigned"}
              </div>
              <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  Start{" "}
                  {formatDate(task.plannedStartDay ?? task.plannedStartDate)}
                </span>
                <span>
                  Due {formatDate(task.plannedDueDay ?? task.plannedDueDate)}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    );

  function openTask(taskNumber: number) {
    navigate(`/teams/${teamKey}/projects/${projectKey}/tasks/${taskNumber}`);
  }

  return (
    <>
      {isLoading ? (
        <div className="list-fill flex flex-col">
          <div className="list-frame flex h-full min-h-0 overflow-hidden rounded-xl border border-border bg-card shadow-panel">
            <Table scrollLabel="Tasks table">
              <TableHeader className="sticky top-0 z-10 bg-muted border-b border-border">
                <TableRow className="hover:bg-transparent">
                  {SORT_COLUMNS.map(([field, label]) => (
                    <TableHead
                      key={field}
                      className="cursor-pointer select-none"
                    >
                      <span className="inline-flex items-center gap-2">
                        {label}
                        <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground opacity-40" />
                      </span>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {Array.from({ length: 10 }).map((_, index) => (
                  <TableRow key={index} className="hover:bg-transparent ">
                    {SORT_COLUMNS.map(([key]) => (
                      <TableCell key={key} className="px-4 py-4">
                        <div className="h-4 animate-pulse rounded-md bg-muted" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : tasks.length > 0 ? (
        <div className="list-fill flex flex-col h-full min-h-0">
          <div className="list-frame flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-xl border border-border bg-card shadow-panel">
            <Table scrollLabel="Tasks table">
              <TableHeader className="sticky top-0 z-10 bg-muted border-b border-border">
                <TableRow className="hover:bg-transparent">
                  {SORT_COLUMNS.map(([field, label]) => (
                    <SortHeader
                      key={field}
                      label={label}
                      field={field as SortField}
                      sortField={sortField}
                      order={sortOrder}
                      onSort={onSort}
                    />
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {tasks.map((task) => (
                  <TableRow
                    key={task.taskNumber}
                    onClick={() => openTask(task.taskNumber)}
                    className="group cursor-pointer transition-colors hover:bg-accent/50"
                  >
                    <TableCell className="px-4 py-3">
                      <div className="truncate text-muted-foreground">
                        {task.taskNumber}
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="max-w-72 font-medium truncate group-hover:text-primary transition-colors">
                        <Link
                          to={`/teams/${teamKey}/projects/${projectKey}/tasks/${task.taskNumber}`}
                          onClick={(event) => event.stopPropagation()}
                          className="rounded-sm underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {task.name}
                        </Link>
                        <ArchiveBadge
                          archived={Boolean(task.deletedAt || task.readOnly)}
                        />
                      </div>
                      <div className="mt-1 max-w-96 truncate text-xs text-muted-foreground">
                        {task.description?.trim() || "No description"}
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <span className={TASK_PRIORITY_STYLES[task.priority]}>
                        {TASK_PRIORITY_LABEL[task.priority]}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <span className={TaskStatusStyles[task.status]}>
                        {TaskStatusLabel[task.status]}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-3">
                      <div className="truncate text-muted-foreground">
                        {task.assignedUser?.firstName}{" "}
                        {task.assignedUser?.lastName}
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <div className="truncate text-muted-foreground">
                        {task.supportUser
                          ? `${task.supportUser.firstName} ${task.supportUser.lastName}`
                          : "-"}
                      </div>
                    </TableCell>

                    <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                      {formatDate(
                        task.plannedStartDay ?? task.plannedStartDate,
                      )}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                      {formatDate(task.plannedDueDay ?? task.plannedDueDate)}
                    </TableCell>

                    <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                      {formatDate(task.createdAt)}
                    </TableCell>

                    <TableCell className="px-4 py-3 text-sm text-muted-foreground">
                      {formatDate(task.lastActivityAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-background/75 px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-foreground">
            {hasActiveFilters ? "No matching tasks" : "No tasks yet"}
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {hasActiveFilters
              ? "Try clearing the search or filters to see more tasks."
              : "Create a task to start tracking work in this project."}
          </p>

          {hasActiveFilters ? (
            <Button
              variant="outline"
              className="mt-6 rounded-xl"
              onClick={onClearFilters}
            >
              Clear filters
            </Button>
          ) : canCreateTask ? (
            <CreateButton
              entity="task"
              className="mt-6"
              onClick={onCreateTask}
            />
          ) : null}
        </div>
      )}
    </>
  );
}
