import type { NullableTeamRole } from "../../features/teams/types/team.types";
import type { UserRole } from "../../features/users/types/userRole.types";

export function resolveRoles(
  globalRole?: UserRole,
  teamRole?: NullableTeamRole,
) {
  return {
    isSuperAdmin: globalRole === "SUPER_ADMIN",
    isGlobalAdmin: globalRole === "ADMIN",
    isOwner: teamRole === "OWNER",
    isAdmin: teamRole === "ADMIN",
    isMember: teamRole === "MEMBER",
  };
}
