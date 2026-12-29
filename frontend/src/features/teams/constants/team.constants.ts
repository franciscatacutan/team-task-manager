import { BASE_SORT_OPTIONS } from "@/common/constants/sort.constants";
import type { SortField } from "@/common/types/sort.types";
import type { TeamRole } from "../types/team.types";

export const TEAM_ROLE_STYLES: Record<TeamRole, string> = {
  OWNER: "bg-review/10 text-review border-review/25",
  ADMIN: "bg-info/10 text-info border-info/25",
  MEMBER: "bg-muted text-quiet border-border",
};

export const TEAM_ROLE_LABEL: Record<TeamRole, string> = {
  OWNER: "Owner",
  ADMIN: "Admin",
  MEMBER: "Member",
};

export const TEAM_LIST_SORT_OPTIONS: { label: string; value: SortField }[] = [
  ...BASE_SORT_OPTIONS,
  { label: "Owner", value: "owner" },
];
