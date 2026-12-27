import { cn } from "@/lib/utils";
import type { Task, TaskScope } from "@/features/tasks/types/task.types";
import type { TaskPermissions } from "@/features/tasks/utils/taskPermissions";
import TaskHeader from "./TaskHeader";
import TaskDescription from "./TaskDescription";
import TaskCommentForm from "./TaskCommentForm";
import TaskActivity from "./TaskActivity";
import TaskMetadata from "./TaskMetadata";

interface Props extends TaskScope {
  task: Task;
  permissions: TaskPermissions;
  presentation: "page" | "dialog";
  onTaskDeleted?: () => void;
}
/** Shared loaded content. Routing, authentication and queries belong to adapters/controller. */
export default function TaskContent({
  task,
  teamKey,
  projectKey,
  permissions,
  presentation,
  onTaskDeleted,
}: Props) {
  const page = presentation === "page";
  return (
    <>
      <TaskHeader
        task={task}
        teamKey={teamKey}
        projectKey={projectKey}
        permissions={permissions}
        onTaskDeleted={onTaskDeleted}
      />
      <div className="min-h-0 flex-1 overflow-y-auto [container-type:size] bg-muted/10 px-4 py-4 sm:px-6 sm:py-5">
        <div
          className={cn(
            "grid gap-4 [overflow-wrap:anywhere] xl:grid-cols-[minmax(0,1fr)_18rem]",
            page && "mx-auto max-w-6xl",
          )}
        >
          <div className="order-2 min-w-0 space-y-4 xl:order-1">
            <TaskDescription
              teamKey={teamKey}
              projectKey={projectKey}
              task={task}
              permissions={permissions}
            />
            {permissions.canComment && (
              <TaskCommentForm
                teamKey={teamKey}
                projectKey={projectKey}
                taskNumber={task.taskNumber}
              />
            )}
            <TaskActivity
              teamKey={teamKey}
              projectKey={projectKey}
              taskNumber={task.taskNumber}
            />
          </div>
          <aside className="order-1 min-w-0 xl:order-2">
            <TaskMetadata
              task={task}
              teamKey={teamKey}
              projectKey={projectKey}
              permissions={permissions}
            />
          </aside>
        </div>
      </div>
    </>
  );
}
