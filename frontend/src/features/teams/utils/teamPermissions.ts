import { resolveRoles } from "../../../common/utils/roleHelpers";
import type { UserRole } from "../../users/types/userRole.types";
import type { NullableTeamRole } from "../types/team.types";

export interface TeamPermissions {
  canViewInsights: boolean;
  canCreateTeam: boolean;
  canEditTeamDetails: boolean;
  canDeleteTeam: boolean;
  canViewDeleteTeam: boolean;
  canTransferOwnership: boolean;
  canChangeRole: boolean;
  canAddMember: boolean;
  canRemoveMember: boolean;
  canCreateProject: boolean;
  canCreateTask: boolean;
}

interface Params {
  globalRole?: UserRole;
  teamRole?: NullableTeamRole;
  isReadOnly?: boolean;
}

export function getTeamPermissions({
  globalRole,
  teamRole,
  isReadOnly = false,
}: Params): TeamPermissions {
  const { isSuperAdmin, isGlobalAdmin, isOwner, isAdmin } = resolveRoles(
    globalRole,
    teamRole,
  );

  const isSystemAdmin = isSuperAdmin || isGlobalAdmin;
  const canManage = isOwner || isAdmin;
  const canWrite = !isReadOnly;

  return {
    canViewInsights: isSystemAdmin || canManage,

    canCreateTeam: isSystemAdmin,

    canEditTeamDetails: canWrite && isOwner,

    canDeleteTeam: canWrite && isOwner,

    canViewDeleteTeam: isSystemAdmin || canManage,

    canTransferOwnership: canWrite && (isOwner || isSuperAdmin),

    canChangeRole: canWrite && (isOwner || isSuperAdmin),

    canAddMember: canWrite && canManage,

    canRemoveMember: canWrite && canManage,

    canCreateProject: canWrite && canManage,

    canCreateTask: canWrite && canManage,
  };
}
