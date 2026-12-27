import { formatUserName } from "@/common/utils/formatUserName";
import { Clock3, Archive, Users } from "lucide-react";

import { HeaderDetail, HeaderOwner } from "@/common/components/HeaderDetails";
import { displayDate } from "@/common/utils/dateFormatter";
import EditableField from "@/common/components/EditableField";
import { useUpdateTeam } from "../hooks/useUpdateTeam";
import type { TeamPermissions } from "../utils/teamPermissions";
import { DeleteTeam } from "./DeleteTeamModal";
import type { Team } from "../types/team.types";

interface Props {
  teamKey: string;
  isLoading: boolean;
  team: Team;
  permissions: TeamPermissions;
}

export default function TeamHeader({
  teamKey,
  isLoading,
  team,
  permissions,
}: Props) {
  const updateTeam = useUpdateTeam(teamKey);
  const createdByName = formatUserName(team.createdBy);
  const deletedByName = formatUserName(team.deletedBy);
  const isDeleted = Boolean(team.deletedAt);

  if (isLoading) {
    return (
      <header className="rounded-2xl border border-border bg-card p-4 shadow-sm">
        <div className="flex items-start justify-between gap-6">
          <div className="flex-1 space-y-3">
            <div className="h-8 w-72 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-full max-w-xl animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-2/3 max-w-md animate-pulse rounded-md bg-muted" />
          </div>

          <div className="h-10 w-28 animate-pulse rounded-xl bg-muted" />
        </div>
      </header>
    );
  }

  return (
    <header className="rounded-xl border border-border bg-card p-4 shadow-panel">
      <div className="relative flex flex-col gap-5">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center text-xs font-medium text-muted-foreground">
              <Users className="mr-1.5 h-3.5 w-3.5" />
              Team
            </span>

            {isDeleted ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-quiet">
                <Archive className="h-3 w-3" />
                Archived
              </span>
            ) : (
              <span className="status-label text-success">Active</span>
            )}
            <div className="ml-auto empty:hidden">
              {permissions.canDeleteTeam && (
                <DeleteTeam teamKey={team.key} teamName={team.name || ""} />
              )}
            </div>
          </div>

          <EditableField
            displayClassName="w-full text-xl font-semibold leading-tight tracking-normal text-foreground sm:text-2xl"
            inputClassName="w-full text-xl font-semibold tracking-normal sm:text-2xl"
            value={team.name}
            maxLength={100}
            onSave={(value) => updateTeam.mutateAsync({ name: value })}
            disabled={!permissions.canEditTeamDetails}
          />

          <EditableField
            displayClassName="w-full text-sm leading-6 text-muted-foreground"
            inputClassName="w-full text-sm"
            placeholder="Add a concise team purpose or operating note"
            multiline
            allowEmpty
            value={team.description}
            maxLength={2000}
            onSave={(value) => updateTeam.mutateAsync({ description: value })}
            disabled={!permissions.canEditTeamDetails}
          />
        </div>

        <div className="grid gap-4 border-t border-border pt-3 lg:grid-cols-[minmax(12rem,0.65fr)_minmax(0,2fr)] lg:items-start">
          <HeaderOwner owner={team.owner} truncate />

          <div className="grid gap-x-5 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
            <HeaderDetail
              truncate
              label="Created"
              value={displayDate(team.createdAt)}
              helper={createdByName ? `by ${createdByName}` : "Creator unset"}
            />
            <HeaderDetail
              truncate
              label="Last activity"
              value={displayDate(team.lastActivityAt)}
              helper={`Updated ${displayDate(team.updatedAt)}`}
              icon={Clock3}
            />
            {isDeleted ? (
              <HeaderDetail
                truncate
                label="Archived"
                value={displayDate(team.deletedAt, "No date")}
                helper={deletedByName ? `by ${deletedByName}` : "Archived"}
                icon={Archive}
              />
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
