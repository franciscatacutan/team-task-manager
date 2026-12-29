import QueryFailure from "@/common/components/QueryFailure";
import {
  useNavigate,
  useOutletContext,
  useParams,
  useSearchParams,
} from "react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import ProjectAssigneeFilter from "@/features/tasks/components/ProjectAssigneeFilter";
import { isTaskPriority } from "@/features/tasks/constants/taskPriority.constants";
import type { TaskQueryParams } from "@/features/tasks/types/task.types";

import { useProject } from "../hooks/useProject";

import TaskBoard from "@/features/tasks/components/TaskBoard";
import { TaskModal } from "@/features/tasks";

import type { Task } from "@/features/tasks/types/task.types";
import { getTaskPermissions } from "@/features/tasks/utils/taskPermissions";
import {
  isTaskStatus,
  type TaskStatus,
} from "@/features/tasks/constants/taskStatus.constants";
import { TASK_LIST_SORT_OPTIONS } from "@/features/tasks/constants/taskSort.constants";

import ProjectHeader from "../../projects/components/ProjectHeader";
import { useDebounce } from "@/common/hooks/useDebounce";
import TaskList from "@/features/tasks/components/TaskList";
import { useUpdateTaskStatus } from "@/features/tasks/hooks/useUpdateTaskStatus";
import { useTasks } from "@/features/tasks/hooks/useTasks";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Kanban, LayoutList, History } from "lucide-react";
import { CreateTaskModal } from "@/features/tasks/components/CreateTaskModal";
import ProjectActivity from "../../projects/components/ProjectActivity";
import ProjectInsightsDashboard from "../../projects/components/ProjectInsightsDashboard";
import ProjectObservabilityLogs from "../../projects/components/ProjectObservabilityLogs";
import { getProjectPermissions } from "../../projects/utils/projectPermissions";
import { useTeamMe } from "@/features/teams/hooks/useTeamMe";
import {
  DELETED_FILTER,
  type DeletedFilter,
} from "@/common/types/deletedFilter.types";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useProjectInsights } from "../hooks/useProjectInsights";
import { BASE_SORT_OPTIONS } from "@/common/constants/sort.constants";
import Toolbar from "@/common/components/toolbar/ToolBar";
import { projectTaskFilters } from "@/features/tasks/constants/taskFilter.constants";
import type { SortField, SortOrder } from "@/common/types/sort.types";
import { Pagination } from "@/common/components/pagination/Pagination";
import type { WorkspaceOutletContext } from "@/layout/workspace/WorkspaceLayout";

const projectViews = ["board", "list", "activity", "insights"] as const;
type ProjectView = (typeof projectViews)[number];

function isProjectView(value: string | null): value is ProjectView {
  return projectViews.some((view) => view === value);
}

function getPaginationOptions(view: ProjectView) {
  return view === "list" ? [10, 20, 40] : [12, 24, 36];
}

export default function ProjectDetails() {
  const { teamKey, projectKey } = useParams<{
    teamKey: string;
    projectKey: string;
  }>();

  const navigate = useNavigate();

  // ---------------- STATE ----------------
  const [open, setOpen] = useState(false);

  const [params, setParams] = useSearchParams();
  const requestedView = params.get("view");
  const view = isProjectView(requestedView) ? requestedView : "board";
  const sizes = getPaginationOptions(view);
  const requestedSize = Number(params.get("size"));
  const size = sizes.includes(requestedSize) ? requestedSize : sizes[0];
  const requestedPage = Number(params.get("page"));
  const page =
    Number.isInteger(requestedPage) &&
    requestedPage >= 0 &&
    requestedPage * size <= 2_147_483_647
      ? requestedPage
      : 0;
  const search = params.get("q") ?? "";
  const sortOptions =
    view === "list" ? TASK_LIST_SORT_OPTIONS : BASE_SORT_OPTIONS;
  const requestedSort = params.get("sort");
  const selectedSort = sortOptions.find(({ value }) => value === requestedSort);
  const unsupportedSort = requestedSort !== null && !selectedSort;
  const sortField = selectedSort?.value ?? "lastActivityAt";
  const sortOrder: SortOrder =
    !unsupportedSort && params.get("order") === "asc" ? "asc" : "desc";
  const priorityFilter = [
    ...new Set(params.getAll("priority").filter(isTaskPriority)),
  ];
  const assigneeId = z.uuid().safeParse(params.get("assigneeId")).data;
  const overdue = params.get("overdue") === "true";
  const visibility = params.get("visibility");
  const deletedFilter: DeletedFilter =
    visibility === "DELETED" || visibility === "ALL" ? visibility : "ACTIVE";

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // ---------------- DERIVED ----------------

  const delayedSearch = useDebounce(search, 400);
  const debouncedSearch = search.trim() ? delayedSearch : "";
  const sort = `${sortField},${sortOrder}`;

  // Keep deep links and tab changes aligned with the default board order.
  useEffect(() => {
    if (view !== "board" || !unsupportedSort) return;
    const next = new URLSearchParams(params);
    next.delete("sort");
    next.delete("order");
    setParams(next, { replace: true, preventScrollReset: true });
  }, [view, unsupportedSort, params, setParams]);

  // ---------------- DATA ----------------

  const {
    data: project,
    isLoading,
    isError,
  } = useProject(teamKey || "", projectKey || "");

  const { team } = useOutletContext<WorkspaceOutletContext>();
  const isProjectReadOnly = Boolean(
    team.deletedAt || project?.deletedAt || project?.readOnly,
  );
  const effectiveDeletedFilter: DeletedFilter = isProjectReadOnly
    ? "ALL"
    : deletedFilter;
  const includeArchived = effectiveDeletedFilter !== "ACTIVE";
  const statusFilter = params
    .getAll("status")
    .filter(isTaskStatus)
    .filter((status) => includeArchived || status !== "DELETED");
  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter.length > 0 ||
    priorityFilter.length > 0 ||
    Boolean(assigneeId) ||
    overdue ||
    deletedFilter !== "ACTIVE";
  const filterValues = {
    statusFilter,
    priorityFilter,
    overdueFilter: overdue ? "true" : undefined,
    deletedFilter: effectiveDeletedFilter,
  };
  const taskFilters: TaskQueryParams = {
    search: debouncedSearch,
    sort,
    status: statusFilter,
    deletedFilter: effectiveDeletedFilter,
    ...(priorityFilter.length ? { priority: priorityFilter } : {}),
    ...(assigneeId ? { assigneeId } : {}),
    ...(overdue ? { overdue: true } : {}),
  };

  const {
    data: tasksData,
    isLoading: isTasksLoading,
    isError: tasksError,
    refetch: retryTasks,
    isFetching: fetchingTasks,
    isPlaceholderData: isTaskPagePlaceholder,
  } = useTasks(
    teamKey || "",
    projectKey || "",
    {
      page,
      size,
      ...taskFilters,
    },
    view === "list",
  );

  const tasks = tasksData?.content ?? [];
  const totalPages = tasksData?.totalPages ?? 0;
  const totalElements = tasksData?.totalElements ?? 0;
  const lastTaskPage = Math.max(0, totalPages - 1);
  const taskPageOutOfRange =
    view === "list" &&
    !isTaskPagePlaceholder &&
    tasksData?.page === page &&
    page > lastTaskPage;

  useEffect(() => {
    if (!taskPageOutOfRange || tasksError || fetchingTasks) return;
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (lastTaskPage > 0) next.set("page", String(lastTaskPage));
        else next.delete("page");
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  }, [taskPageOutOfRange, tasksError, fetchingTasks, lastTaskPage, setParams]);

  const updateStatus = useUpdateTaskStatus(teamKey || "", projectKey || "");

  // ---------------- HANDLERS ----------------

  function updateView(values: Record<string, string | string[] | null>) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(values)) {
          next.delete(key);
          if (Array.isArray(value)) {
            value.forEach((entry) => next.append(key, entry));
          } else if (value) {
            next.set(key, value);
          }
        }
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  }

  const handleSearchChange = (value: string) =>
    updateView({ q: value, page: null });

  const handleViewChange = (value: string) => {
    if (isProjectView(value))
      updateView({ view: value, page: null, size: null });
  };

  const handleSort = (field: SortField) =>
    updateView({
      sort: field,
      order: sortField === field && sortOrder === "desc" ? "asc" : null,
      page: null,
    });

  const handleToggleSortOrder = () =>
    updateView({ order: sortOrder === "desc" ? "asc" : null, page: null });

  const handleFilterChange = (key: string, value: string | string[]) => {
    if (key === "statusFilter") {
      const statuses = Array.isArray(value) ? value : value ? [value] : [];
      updateView({ status: statuses.filter(isTaskStatus), page: null });
    } else if (key === "priorityFilter") {
      const priorities = Array.isArray(value) ? value : [value];
      updateView({ priority: priorities.filter(isTaskPriority), page: null });
    } else if (key === "overdueFilter") {
      updateView({ overdue: value === "true" ? value : null, page: null });
    } else if (key === "deletedFilter") {
      updateView({
        ...(value !== "DELETED" && value !== "ALL"
          ? { status: statusFilter.filter((status) => status !== "DELETED") }
          : {}),
        visibility: value === "DELETED" || value === "ALL" ? value : null,
        page: null,
      });
    }
  };

  const handleClearFilters = () =>
    updateView({
      q: null,
      status: null,
      priority: null,
      assigneeId: null,
      overdue: null,
      visibility: null,
      page: null,
    });

  function handleStatusChange(
    taskNumber: number,
    status: TaskStatus,
    checkCurrent = false,
  ) {
    return updateStatus.mutateAsync({
      taskNumber,
      status,
      ...(checkCurrent ? { checkCurrent: true } : {}),
    });
  }

  // ---------------- PERMISSIONS ----------------

  const { user } = useAuth();
  const membership = useTeamMe(teamKey || "");
  const teamMe = membership.isError ? undefined : membership.data;

  const permissions = getProjectPermissions({
    globalRole: user?.role,
    teamRole: teamMe?.role,
    isReadOnly: isProjectReadOnly,
  });

  const visibleView =
    view === "insights" && !permissions.canViewInsights ? "board" : view;
  const showInsights = Boolean(
    project && !isError && visibleView === "insights",
  );
  const {
    data: projectInsights,
    isLoading: isProjectInsightsLoading,
    isError: isProjectInsightsError,
    refetch: retryProjectInsights,
  } = useProjectInsights(teamKey || "", projectKey || "", showInsights);

  // ------------------ FILTERS ------------------
  const taskFilterGroups = projectTaskFilters(includeArchived);
  const filterConfig =
    permissions.canViewDeleteTask && !isProjectReadOnly
      ? [...taskFilterGroups, ...DELETED_FILTER]
      : taskFilterGroups;

  const filters = {
    config: filterConfig,
    values: filterValues,
    onChange: handleFilterChange,
    onClear: handleClearFilters,
  };

  if (!teamKey || !projectKey) {
    return (
      <ProjectDetailsState
        title="Invalid project"
        description="This project route is missing the team or project identifier."
      />
    );
  }

  if (isLoading) {
    return <ProjectDetailsSkeleton />;
  }

  if (isError || !project) {
    return (
      <ProjectDetailsState
        title="Project not found"
        description="The project may have been deleted, moved, or you may not have access to it."
      />
    );
  }

  return (
    <div className="list-layout flex flex-col h-full min-h-0 gap-3">
      <ProjectHeader
        key={JSON.stringify([teamKey, projectKey])}
        teamKey={teamKey}
        project={project}
        onCreateTask={() => setOpen(true)}
        onProjectDeleted={() => navigate(`/teams/${teamKey}/projects`)}
        permissions={permissions}
      />
      <CreateTaskModal
        teamKey={teamKey}
        projectKey={projectKey}
        open={open && !isProjectReadOnly}
        onOpenChange={setOpen}
      />
      {(visibleView === "board" || visibleView === "list") && (
        <Toolbar
          mobileListSort
          extraActiveCount={assigneeId ? 1 : 0}
          compact
          search={{
            label: "Search tasks",
            value: search,
            onChange: handleSearchChange,
          }}
          filters={filters}
          view={visibleView}
          sort={{
            field: sortField,
            order: sortOrder,
            options: sortOptions,
            onFieldChange: handleSort,
            onToggleOrder: handleToggleSortOrder,
          }}
        >
          <ProjectAssigneeFilter
            key={JSON.stringify([teamKey, projectKey])}
            teamKey={teamKey}
            projectKey={projectKey}
            deletedFilter={effectiveDeletedFilter}
            value={assigneeId}
            onChange={(value) => updateView({ assigneeId: value, page: null })}
          />
        </Toolbar>
      )}

      <Tabs
        value={visibleView}
        onValueChange={handleViewChange}
        className="list-fill flex min-w-0 flex-col flex-1 min-h-0"
      >
        <TabsList className="grid group-data-horizontal/tabs:h-auto w-full grid-cols-2 gap-1 rounded-xl border border-border bg-card p-1 shadow-panel sm:inline-flex sm:w-fit">
          <TabsTrigger
            value="board"
            className=" flex items-center gap-2 px-3 py-1.5 text-sm rounded-md data-[state=active]:bg-accent data-[state=active]:text-accent-foreground text-muted-foreground hover:bg-muted transition-colors "
          >
            <Kanban className="h-4 w-4" />
            Board
          </TabsTrigger>

          <TabsTrigger
            value="list"
            className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md data-[state=active]:bg-accent data-[state=active]:text-accent-foreground text-muted-foreground hover:bg-muted transition-colors "
          >
            <LayoutList className="h-4 w-4" />
            List
          </TabsTrigger>

          <TabsTrigger
            value="activity"
            className=" flex items-center gap-2 px-3 py-1.5 text-sm rounded-md data-[state=active]:bg-accent data-[state=active]:text-accent-foreground text-muted-foreground hover:bg-muted transition-colors "
          >
            <History className="h-4 w-4" />
            Activity
          </TabsTrigger>

          {permissions.canViewInsights && (
            <TabsTrigger
              value="insights"
              className=" flex items-center gap-2 px-3 py-1.5 text-sm rounded-md data-[state=active]:bg-accent data-[state=active]:text-accent-foreground text-muted-foreground hover:bg-muted transition-colors "
            >
              <BarChart3 className="h-4 w-4" />
              Insights
            </TabsTrigger>
          )}
        </TabsList>
        <div className="list-fill flex min-w-0 flex-col flex-1 min-h-0">
          <TabsContent
            value="board"
            className="list-fill flex flex-col flex-1 min-h-0 gap-3"
          >
            <TaskBoard
              isUpdating={updateStatus.isPending}
              teamKey={teamKey}
              projectKey={projectKey}
              params={taskFilters}
              canChangeTaskStatus={(task) =>
                !updateStatus.isPending &&
                getTaskPermissions({
                  globalRole: user?.role,
                  teamRole: teamMe?.role,
                  userId: teamMe?.userId,
                  assigneeId: task.assignedUser?.id,
                  supportId: task.supportUser?.id,
                  isReadOnly:
                    isProjectReadOnly ||
                    Boolean(task.deletedAt || task.readOnly),
                }).canChangeStatus
              }
              onStatusChange={handleStatusChange}
              onOpenTask={setSelectedTask}
            />
          </TabsContent>
          <TabsContent
            value="list"
            className="list-fill flex flex-col flex-1 min-h-0 gap-3"
          >
            {tasksError ? (
              <QueryFailure
                label="tasks"
                onRetry={retryTasks}
                pending={fetchingTasks}
              />
            ) : (
              <TaskList
                tasks={tasks}
                isLoading={
                  isTasksLoading ||
                  taskPageOutOfRange ||
                  (Boolean(isTaskPagePlaceholder) && tasks.length === 0)
                }
                teamKey={teamKey}
                projectKey={projectKey}
                onCreateTask={() => setOpen(true)}
                onClearFilters={handleClearFilters}
                sortField={sortField}
                sortOrder={sortOrder}
                onSort={handleSort}
                canCreateTask={permissions.canCreateTask}
                hasActiveFilters={hasActiveFilters}
              />
            )}
          </TabsContent>
          <TabsContent
            value="activity"
            className="list-fill flex min-w-0 flex-col flex-1 min-h-0"
          >
            <ProjectActivity
              teamKey={teamKey}
              projectKey={projectKey}
              onOpenTask={(taskNumber) =>
                setSelectedTask({ taskNumber: taskNumber } as Task)
              }
            />
          </TabsContent>
          <TabsContent value="insights" className="flex flex-col min-h-0 gap-4">
            <ProjectInsightsDashboard
              insights={projectInsights}
              isLoading={isProjectInsightsLoading}
              isError={isProjectInsightsError}
              onRetry={retryProjectInsights}
              overdueTasksPath="?view=list&overdue=true"
            />
            <div className="pb-4">
              <ProjectObservabilityLogs
                teamKey={teamKey}
                projectKey={projectKey}
              />
            </div>
          </TabsContent>
        </div>
      </Tabs>
      {view === "list" &&
        !tasksError &&
        !taskPageOutOfRange &&
        totalPages > 1 && (
          <Pagination
            page={page}
            size={size}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={(nextPage) => updateView({ page: String(nextPage) })}
            onSizeChange={(nextSize) =>
              updateView({ page: null, size: String(nextSize) })
            }
            options={sizes}
          />
        )}
      {selectedTask && (
        <TaskModal
          isWorkspaceReadOnly={isProjectReadOnly}
          open={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          onTaskDeleted={() => setSelectedTask(null)}
          taskNumber={selectedTask.taskNumber}
          teamKey={teamKey}
          projectKey={projectKey}
        />
      )}
    </div>
  );
}

function ProjectDetailsSkeleton() {
  return (
    <div className="flex h-full min-h-0 flex-col gap-6">
      <header className="rounded-2xl border border-border/60 bg-background/95 p-4 shadow-sm">
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1 space-y-3">
            <div className="h-8 w-72 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-full max-w-xl animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-2/3 max-w-md animate-pulse rounded-md bg-muted" />
          </div>

          <div className="h-10 w-28 animate-pulse rounded-xl bg-muted" />
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-64 animate-pulse rounded-2xl border border-border/60 bg-muted/25"
          />
        ))}
      </div>
    </div>
  );
}

function ProjectDetailsState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex h-full min-h-0 items-center justify-center rounded-2xl border border-dashed border-border/70 bg-background/75 px-6 py-16 text-center">
      <div>
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}
