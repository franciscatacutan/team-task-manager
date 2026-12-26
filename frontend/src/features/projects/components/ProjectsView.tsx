import {
  useNavigate,
  useOutletContext,
  useParams,
  useSearchParams,
} from "react-router";
import { useState } from "react";
import { useDebounce } from "../../../common/hooks/useDebounce";
import { useProjects } from "../hooks/useProjects";
import { CreateProjectModal } from "./CreateProjectModal";
import { ProjectsHeader } from "./ProjectsHeader";
import {
  DELETED_FILTER,
  type DeletedFilter,
} from "../../../common/types/deletedFilter.types";
import { useTeamMe } from "../../teams/hooks/useTeamMe";
import { getProjectPermissions } from "../utils/projectPermissions";
import { getUserFromToken } from "../../users/api/userApi";
import { Pagination } from "../../../common/components/pagination/Pagination";
import ProjectsBoard from "./ProjectsBoard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertCircle, LayoutGrid, LayoutList, RefreshCw } from "lucide-react";
import ProjectsList from "./ProjectsList";
import type { SortField, SortOrder } from "@/common/types/sort.types";
import {
  isProjectStatus,
  PROJECT_LIST_SORT_OPTIONS,
} from "../utils/project.constants";
import type { ProjectStatus } from "../types/project.types";
import { BASE_SORT_OPTIONS } from "@/common/constants/sort.constants";
import Toolbar from "@/common/components/toolbar/ToolBar";
import { PROJECT_STATUS_FILTER } from "../constants/projectFilter.constants";
import { Button } from "@/components/ui/button";
import type { WorkspaceOutletContext } from "@/layout/workspace/WorkspaceLayout";

export default function ProjectsPage() {
  const { teamKey } = useParams<{
    teamKey: string;
  }>();

  const navigate = useNavigate();

  // ---------------- STATE ----------------

  const [open, setOpen] = useState(false);

  const [view, setView] = useState<"board" | "list">("board");

  const getPaginationOptions = (type: "board" | "list") =>
    type === "board" ? [12, 24, 36] : [10, 20, 40];

  const [page, setPage] = useState(0);
  const [size, setSize] = useState<number>(getPaginationOptions("board")[0]);

  const [search, setSearch] = useState("");

  const [sortField, setSortField] = useState<SortField>("lastActivityAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  const [params, setParams] = useSearchParams();
  const statusFilter = params.getAll("status").filter(isProjectStatus);
  function setStatusFilter(statuses: ProjectStatus[]) {
    const next = new URLSearchParams(params);
    next.delete("status");
    for (const status of new Set(statuses)) next.append("status", status);
    setParams(next, { replace: true });
  }

  const [deletedFilter, setDeletedFilter] = useState<DeletedFilter>("ACTIVE");

  // ---------------- DERIVED ----------------

  const debouncedSearch = useDebounce(search, 400);
  const sort = `${sortField},${sortOrder}`;

  const sortOptions =
    view === "board" ? BASE_SORT_OPTIONS : PROJECT_LIST_SORT_OPTIONS;
  const hasActiveFilters =
    search.trim().length > 0 ||
    statusFilter.length > 0 ||
    deletedFilter !== "ACTIVE";

  // ---------------- DATA ----------------
  const { team } = useOutletContext<WorkspaceOutletContext>();
  const isWorkspaceReadOnly = Boolean(team.deletedAt);
  const effectiveDeletedFilter: DeletedFilter = isWorkspaceReadOnly
    ? "ALL"
    : deletedFilter;
  const filterValues = {
    statusFilter,
    deletedFilter: effectiveDeletedFilter,
  };

  const { data, isError, isLoading, refetch } = useProjects(teamKey || "", {
    page,
    size,
    search: debouncedSearch,
    status: statusFilter,
    sort,
    deletedFilter: effectiveDeletedFilter,
  });

  const projects = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const totalElements = data?.totalElements ?? 0;

  // ---------------- HANDLERS ----------------

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(0);
  };

  const handleViewChange = (value: string) => {
    const nextView = value as "board" | "list";

    setView(nextView);
    setPage(0);
    setSize(getPaginationOptions(nextView)[0]);
  };

  const handleSort = (field: SortField) => {
    setSortField((prevField) => {
      if (prevField === field) {
        setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
        return prevField;
      }

      setSortOrder("desc");
      return field;
    });

    setPage(0);
  };

  const handleToggleSortOrder = () => {
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    setPage(0);
  };

  const handleFilterChange = (key: string, value: string | string[]) => {
    setPage(0);

    if (key === "statusFilter") {
      const statuses = Array.isArray(value) ? value : value ? [value] : [];
      setStatusFilter(statuses.filter(isProjectStatus));
    }

    if (key === "deletedFilter") {
      setDeletedFilter(
        (typeof value === "string" && value
          ? value
          : "ACTIVE") as DeletedFilter,
      );
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter([]);
    setDeletedFilter("ACTIVE");
    setPage(0);
  };

  function openProject(projectKey: string) {
    navigate(`/teams/${teamKey}/projects/${projectKey}`);
  }

  // ---------------- PERMISSIONS ----------------

  const user = getUserFromToken();
  const { data: teamMe } = useTeamMe(teamKey || "");

  const permissions = getProjectPermissions({
    globalRole: user?.role,
    teamRole: teamMe?.role,
    isReadOnly: isWorkspaceReadOnly,
  });

  // ------------------ FILTERS ------------------
  const filterConfig = permissions.canViewDeleteProject
    ? [...PROJECT_STATUS_FILTER, ...DELETED_FILTER]
    : PROJECT_STATUS_FILTER;

  const filters = {
    config: filterConfig,
    values: filterValues,
    onChange: handleFilterChange,
    onDeletedChange: setDeletedFilter,
    onClear: handleClearFilters,
  };

  if (!teamKey) return <div role="alert">Invalid workspace</div>;

  return (
    <div className="list-layout space-y-6 flex flex-1 flex-col min-h-0 h-full">
      <ProjectsHeader
        canCreateProject={permissions.canCreateProject}
        onCreateProject={() => setOpen(true)}
      />

      <CreateProjectModal
        teamKey={teamKey || ""}
        open={open}
        onOpenChange={setOpen}
      />

      <Toolbar
        search={{
          label: "Search projects",
          value: search,
          onChange: handleSearchChange,
        }}
        filters={filters}
        view={view}
        sort={{
          field: sortField,
          order: sortOrder,
          options: sortOptions,
          onFieldChange: handleSort,
          onToggleOrder: handleToggleSortOrder,
        }}
      />

      {isError ? (
        <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-destructive/30 bg-destructive/5 px-6 py-16 text-center">
          <div>
            <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Projects could not be loaded
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Check your connection and try again.
            </p>
            <Button
              className="mt-6 rounded-xl"
              variant="outline"
              onClick={() => refetch()}
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          </div>
        </div>
      ) : (
        <Tabs
          value={view}
          onValueChange={handleViewChange}
          className="list-fill flex flex-col flex-1 min-h-0"
        >
          <TabsList className="inline-flex gap-1 rounded-xl border border-border bg-card p-1 shadow-panel">
            <TabsTrigger
              value="board"
              className=" flex items-center gap-2 px-3 py-1.5 text-sm rounded-md data-[state=active]:bg-accent data-[state=active]:text-accent-foreground text-muted-foreground hover:bg-muted transition-colors "
            >
              <LayoutGrid className="h-4 w-4" />
              Board
            </TabsTrigger>
            <TabsTrigger
              value="list"
              className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-md data-[state=active]:bg-accent data-[state=active]:text-accent-foreground text-muted-foreground hover:bg-muted transition-colors "
            >
              <LayoutList className="h-4 w-4" />
              List
            </TabsTrigger>
          </TabsList>
          <TabsContent
            value="board"
            className="list-fill flex flex-col flex-1 min-h-0 gap-3"
          >
            <ProjectsBoard
              projects={projects}
              isLoading={isLoading}
              teamKey={teamKey}
              onCreateProject={() => setOpen(true)}
              onClearFilters={handleClearFilters}
              canCreateProject={permissions.canCreateProject}
              hasActiveFilters={hasActiveFilters}
            />
          </TabsContent>

          <TabsContent
            value="list"
            className="list-fill flex flex-col flex-1 min-h-0 gap-3"
          >
            <ProjectsList
              teamKey={teamKey}
              projects={projects}
              isLoading={isLoading}
              openProject={openProject}
              onCreateProject={() => setOpen(true)}
              onClearFilters={handleClearFilters}
              sortField={sortField}
              sortOrder={sortOrder}
              onSort={handleSort}
              canCreateProject={permissions.canCreateProject}
              hasActiveFilters={hasActiveFilters}
            />
          </TabsContent>
        </Tabs>
      )}

      {totalPages > 1 && (
        <Pagination
          page={page}
          size={size}
          totalPages={totalPages}
          totalElements={totalElements}
          onPageChange={setPage}
          onSizeChange={(size) => {
            setPage(0);
            setSize(size);
          }}
          options={getPaginationOptions(view)}
        />
      )}
    </div>
  );
}
