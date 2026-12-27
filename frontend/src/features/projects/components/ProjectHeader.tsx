import { CheckCircle2, ChevronDown, Archive } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

import EditableField from "../../../common/components/EditableField";
import CreateButton from "@/common/components/CreateButton";
import { Avatar, AvatarFallback } from "../../../components/ui/avatar";
import { displayDate, formatActualDates } from "@/common/utils/dateFormatter";
import { getInitials } from "@/common/utils/getInitials";
import { useUpdateProject } from "../hooks/useUpdateProject";
import type { Project } from "../types/project.types";
import {
  ProjectStatusLabel,
  ProjectStatusStyles,
} from "../constants/projectStatus.constants";
import type { ProjectPermissions } from "../utils/projectPermissions";
import { DeleteProjectButton } from "./DeleteProjectButton";
import ProjectStatusControl from "./ProjectStatusControl";
import ProjectDueDateControl from "./ProjectDueDateControl";

interface Props {
  permissions: ProjectPermissions;
  teamKey: string;
  project: Project;
  onCreateTask: () => void;
  onProjectDeleted?: () => void;
}

export default function ProjectHeader({
  teamKey,
  project,
  permissions,
  onCreateTask,
  onProjectDeleted,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();
  const updateProject = useUpdateProject(teamKey, project.key);
  const owner = project.owner ?? project.createdBy;
  const ownerName = formatUserName(owner);
  const createdByName = formatUserName(project.createdBy);
  const completedByName = formatUserName(project.completedBy);
  const deletedByName = formatUserName(project.deletedBy);
  const isDeleted = Boolean(project.deletedAt || project.readOnly);

  return (
    <header className="@container shrink-0 rounded-xl border border-border bg-card p-3 shadow-panel">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex w-full min-w-0 items-center justify-between gap-2 @2xl:w-auto @2xl:max-w-full @2xl:justify-start">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <EditableField
              displayClassName="w-full text-xl font-semibold leading-tight tracking-normal text-foreground sm:text-2xl"
              inputClassName="w-full text-xl font-semibold tracking-normal sm:text-2xl"
              value={project.name}
              maxLength={100}
              onSave={(value) => updateProject.mutateAsync({ name: value })}
              disabled={!permissions.canEditProjectDetails}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {permissions.canChangeProjectStatus ? (
              <ProjectStatusControl
                key={`${teamKey}/${project.key}`}
                teamKey={teamKey}
                projectKey={project.key}
                status={project.status}
              />
            ) : (
              <span className={ProjectStatusStyles[project.status]}>
                {ProjectStatusLabel[project.status]}
              </span>
            )}

            {isDeleted ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-quiet">
                <Archive className="h-3 w-3" />
                Archived
              </span>
            ) : null}
          </div>
        </div>
        <div className="ml-auto flex w-full items-center justify-between gap-2 @2xl:w-auto">
          <button
            type="button"
            aria-label="Project details"
            aria-expanded={expanded}
            aria-controls={detailsId}
            onClick={() => setExpanded(!expanded)}
            className="inline-flex h-11 @2xl:h-9 items-center gap-1 rounded-lg px-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="@max-[18rem]:hidden">Project details</span>
            <span className="@min-[18rem]:hidden">Details</span>
            <ChevronDown
              aria-hidden="true"
              className={expanded ? "size-4 rotate-180" : "size-4"}
            />
          </button>

          {permissions.canCreateTask && (
            <CreateButton
              entity="task"
              className="w-auto shrink-0 @max-2xl:h-11"
              onClick={onCreateTask}
            />
          )}
        </div>
      </div>
      <div
        hidden={!expanded}
        id={detailsId}
        className="mt-3 space-y-3 md:max-h-[40dvh] md:overflow-y-auto border-t pt-3 [overflow-wrap:anywhere]"
      >
        <EditableField
          displayClassName="w-full text-sm leading-6 text-muted-foreground"
          inputClassName="w-full text-sm"
          placeholder="Add a concise project summary or goal"
          multiline
          allowEmpty
          value={project.description}
          maxLength={2000}
          onSave={(value) => updateProject.mutateAsync({ description: value })}
          disabled={!permissions.canEditProjectDetails}
        />
        <div className="grid gap-4 lg:grid-cols-[minmax(12rem,0.65fr)_minmax(0,2fr)] lg:items-start">
          <div className="flex min-w-0 items-center gap-3">
            <Avatar className="h-8 w-8 border border-border">
              <AvatarFallback className="text-xs font-medium">
                {getInitials(owner)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 space-y-0.5">
              <p className="text-xs font-medium text-muted-foreground">Owner</p>
              <p className="text-sm font-medium text-foreground">{ownerName}</p>
              <p className="text-xs text-muted-foreground">{owner.email}</p>
            </div>
          </div>

          <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
            <HeaderDetail
              label="Created"
              value={displayDate(project.createdAt)}
              helper={`by ${createdByName}`}
            />
            <HeaderDetail
              label="Planned"
              value={formatDateRange(
                project.plannedStartDay ?? project.plannedStartDate,
                project.plannedDueDay ?? project.plannedDueDate,
                "TBD",
                "TBD",
              )}
              action={
                permissions.canEditProjectDetails && (
                  <ProjectDueDateControl
                    key={JSON.stringify([teamKey, project.key])}
                    teamKey={teamKey}
                    projectKey={project.key}
                    currentDay={project.plannedDueDay ?? null}
                    startDay={project.plannedStartDay}
                  />
                )
              }
            />
            <HeaderDetail
              label="Actual"
              value={formatActualDates(
                project.actualStartDate,
                project.actualCompletionDate,
              )}
              helper="Execution dates"
            />

            <HeaderDetail
              label="Last activity"
              value={displayDate(project.lastActivityAt)}
              helper={`Updated ${displayDate(project.updatedAt)}`}
            />
            {project.actualCompletionDate || project.completedBy ? (
              <HeaderDetail
                label="Completed"
                value={displayDate(project.actualCompletionDate, "No date")}
                helper={
                  completedByName ? `by ${completedByName}` : "Completion set"
                }
                icon={CheckCircle2}
              />
            ) : null}
            {isDeleted ? (
              <HeaderDetail
                label="Archived"
                value={displayDate(project.deletedAt, "No date")}
                helper={deletedByName ? `by ${deletedByName}` : "Archived"}
                icon={Archive}
              />
            ) : null}
          </div>
        </div>
        <div className="flex justify-end empty:hidden">
          {permissions.canDeleteProject && (
            <DeleteProjectButton
              teamKey={teamKey}
              projectKey={project.key}
              projectName={project.name}
              onProjectDeleted={onProjectDeleted}
            />
          )}
        </div>
      </div>
    </header>
  );
}

type ProjectUser = Project["createdBy"];
type HeaderIcon = typeof CheckCircle2;

function formatUserName(user?: ProjectUser | null) {
  if (!user) return "Unknown user";

  return `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.email;
}

function formatDateRange(
  start?: string | null,
  end?: string | null,
  startFallback = "Not set",
  endFallback = "Not set",
) {
  return `${displayDate(start, startFallback)} to ${displayDate(
    end,
    endFallback,
  )}`;
}

function HeaderDetail({
  label,
  value,
  helper,
  action,
  icon: Icon,
}: {
  label: string;
  value: string;
  helper?: string;
  action?: ReactNode;
  icon?: HeaderIcon;
}) {
  return (
    <div className="min-w-0 border-l border-border pl-3">
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
        <span>{label}</span>
      </div>
      <p className="mt-0.5 text-sm font-medium text-foreground">{value}</p>
      {action}
      {helper ? (
        <p className="text-xs text-muted-foreground">{helper}</p>
      ) : null}
    </div>
  );
}
