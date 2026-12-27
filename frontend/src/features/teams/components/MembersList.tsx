import { SortControl } from "@/common/components/toolbar/SortControl";
import { getInitials } from "@/common/utils/getInitials";
import { USER_ROLE_LABEL } from "@/features/users/constants/user.constants";
import UserProfileLink from "@/features/users/components/UserProfileLink";
import { SortHeader } from "@/common/components/toolbar/SortHeader";
import { useState } from "react";
import { MoreHorizontal } from "lucide-react";

import { formatDate } from "../../../common/utils/dateFormatter";

import { Avatar, AvatarFallback } from "../../../components/ui/avatar";
import { Button } from "../../../components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../components/ui/dropdown-menu";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";

import MemberRoleControl from "./MemberRoleControl";
import RemoveMemberModal from "./RemoveMemberModal";
import { TEAM_ROLE_STYLES, TEAM_ROLE_LABEL } from "../constants/team.constants";
import { cn } from "../../../lib/utils";
import TransferOwnershipModal from "./TransferOwnershipModal";
import type { TeamPermissions } from "../../teams/utils/teamPermissions";
import { useTeamMe } from "../../teams/hooks/useTeamMe";
import type { TeamMember } from "../types/team.types";
import {
  Pagination,
  type PaginationProps,
} from "../../../common/components/pagination/Pagination";

const memberColumns = [
  ["user.lastName", "Name"],
  ["role", "Role"],
  ["user.email", "Email"],
  ["joinedAt", "Joined date"],
];
interface Props {
  canViewProfile?: (member: TeamMember) => boolean;
  permissions: TeamPermissions;
  teamKey: string;
  members: TeamMember[];
  isLoading: boolean;
  pagination: PaginationProps;
  sort: string;
  onSortChange: (sort: string) => void;
}

export default function MembersList({
  canViewProfile = () => false,
  permissions,
  teamKey,
  members,
  isLoading,
  pagination,
  sort,
  onSortChange,
}: Props) {
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  const [removeOpen, setRemoveOpen] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);

  const handleSort = (field: string) => {
    const [currentField, direction] = sort.split(",");

    if (currentField === field) {
      const newDir = direction === "asc" ? "desc" : "asc";
      onSortChange(`${field},${newDir}`);
    } else {
      onSortChange(`${field},asc`);
    }
  };

  const onOpenRemove = (member: TeamMember) => {
    setSelectedMember(member);
    setRemoveOpen(true);
  };

  function onOpenTransfer(member: TeamMember) {
    setSelectedMember(member);
    setTransferOpen(true);
  }

  const { data: teamMe } = useTeamMe(teamKey || "");

  const isOwner = teamMe?.role === "OWNER";
  const canShowActions =
    permissions.canTransferOwnership || permissions.canRemoveMember;

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-border/60 bg-background/92 p-6 text-sm text-muted-foreground shadow-sm">
        Loading members...
      </div>
    );
  }

  if (!members.length) {
    return (
      <div className="rounded-2xl border border-dashed border-border/70 bg-background/70 px-6 py-14 text-center">
        <h2 className="text-base font-semibold text-foreground">
          No members found
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Try adjusting the search or role filter.
        </p>
      </div>
    );
  }
  return (
    <section className="@container list-fill flex flex-col h-full min-h-0 gap-6">
      <div className="list-frame flex @max-3xl:flex-col flex-1 min-h-0 min-w-0 rounded-xl border border-border bg-card shadow-panel overflow-hidden">
        <div className="@3xl:hidden p-2 border-b">
          <SortControl
            field={sort.split(",")[0]}
            order={sort.endsWith(",asc") ? "asc" : "desc"}
            options={memberColumns.map(([value, label]) => ({ label, value }))}
            onFieldChange={handleSort}
            onToggleOrder={() => handleSort(sort.split(",")[0])}
          />
        </div>
        <Table className="@max-3xl:block" scrollLabel="Team members table">
          <TableHeader className="@max-3xl:hidden sticky top-0 z-30 bg-muted px-4 border-b border-border">
            <TableRow>
              {memberColumns.map(([field, label]) => (
                <SortHeader
                  key={field}
                  label={label}
                  field={field}
                  sortField={sort.split(",")[0]}
                  order={sort.endsWith(",asc") ? "asc" : "desc"}
                  onSort={handleSort}
                />
              ))}
              {canShowActions && (
                <TableHead className="px-4 text-right text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Actions
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody className="@max-3xl:block">
            {members.map((member) => {
              const role = member.teamRole ?? "MEMBER";
              return (
                <TableRow
                  key={member.id}
                  className="hover:bg-accent/50 @max-3xl:grid @max-md:grid-cols-[minmax(0,1fr)_auto] @md:@max-3xl:grid-cols-[minmax(0,1fr)_auto_auto] @max-3xl:items-center @max-3xl:gap-2 @max-3xl:p-3 @max-3xl:[&>td]:p-0"
                >
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8 ring-1 ring-border/60">
                        <AvatarFallback className="text-[11px]">
                          {getInitials(member)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0">
                        <div className="truncate font-medium text-foreground @max-3xl:whitespace-normal @max-3xl:[overflow-wrap:anywhere]">
                          <UserProfileLink
                            user={member}
                            enabled={canViewProfile(member)}
                          />
                        </div>
                        {member.globalRole && (
                          <div className="truncate text-xs text-muted-foreground">
                            {USER_ROLE_LABEL[member.globalRole]}
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="px-4 py-3 @max-md:row-start-3 @md:@max-3xl:row-start-1 @md:@max-3xl:col-start-2">
                    {role !== "OWNER" && permissions.canChangeRole ? (
                      <MemberRoleControl
                        teamKey={teamKey}
                        member={member}
                        disabled={member.id === teamMe?.userId}
                      />
                    ) : (
                      <span
                        className={cn(
                          "inline-flex h-8 items-center rounded-full border px-3 text-xs font-semibold",
                          TEAM_ROLE_STYLES[role],
                        )}
                      >
                        {TEAM_ROLE_LABEL[role]}
                      </span>
                    )}
                  </TableCell>

                  <TableCell className="px-4 py-3 text-sm text-muted-foreground @max-md:col-span-2 @max-3xl:row-start-2 @max-3xl:whitespace-normal @max-3xl:[overflow-wrap:anywhere]">
                    {member.email}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-sm text-muted-foreground @max-md:col-span-2 @max-md:row-start-4 @md:@max-3xl:row-start-2 @md:@max-3xl:col-span-2 @md:@max-3xl:text-right @max-3xl:text-xs">
                    <span className="@3xl:hidden">Joined </span>
                    {formatDate(member.joinedAt)}
                  </TableCell>

                  {canShowActions && (
                    <TableCell className="px-4 py-3 text-right @max-3xl:row-start-1 @max-md:col-start-2 @md:@max-3xl:col-start-3">
                      {member.teamRole !== "OWNER" &&
                        (permissions.canTransferOwnership ||
                          (permissions.canRemoveMember &&
                            (isOwner || member.teamRole === "MEMBER"))) && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                aria-label={`Actions for ${member.firstName} ${member.lastName}`}
                                size="sm"
                                variant="ghost"
                                className="size-11 @3xl:size-8 rounded-full p-0"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-fit">
                              {permissions.canTransferOwnership && (
                                <>
                                  <DropdownMenuItem
                                    onClick={() => onOpenTransfer(member)}
                                    className="text-muted-foreground"
                                  >
                                    Make Owner
                                  </DropdownMenuItem>
                                  {permissions.canRemoveMember &&
                                    (isOwner ||
                                      member.teamRole === "MEMBER") && (
                                      <DropdownMenuSeparator />
                                    )}
                                </>
                              )}
                              {permissions.canRemoveMember &&
                                (isOwner || member.teamRole === "MEMBER") && (
                                  <DropdownMenuItem
                                    onClick={() => onOpenRemove(member)}
                                    className="flex items-center justify-between text-destructive focus:text-destructive"
                                  >
                                    <span>Remove Member</span>
                                  </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                    </TableCell>
                  )}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      {pagination.totalPages > 1 && (
        <Pagination
          page={pagination.page}
          size={pagination.size}
          totalPages={pagination.totalPages}
          totalElements={pagination.totalElements}
          onPageChange={pagination.onPageChange}
          onSizeChange={(size) => {
            pagination.onPageChange(0);
            pagination.onSizeChange(size);
          }}
        />
      )}

      <TransferOwnershipModal
        teamKey={teamKey}
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        members={members}
        isCurrentOwner={isOwner}
        preselectedUserId={selectedMember?.id ?? null}
      />

      <RemoveMemberModal
        teamKey={teamKey}
        open={removeOpen}
        onClose={() => setRemoveOpen(false)}
        member={selectedMember}
      />
    </section>
  );
}
