import type { SortField } from "@/common/types/sort.types";
import type { UserRole } from "../types/userRole.types";

export const USER_ROLE_LABEL: Record<UserRole, string> = {
  USER: "User",
  ADMIN: "Admin",
  SUPER_ADMIN: "Super Admin",
};

export const USER_ROLE_STYLES: Record<UserRole, string> = {
  SUPER_ADMIN: "bg-review/10 text-review border-review/25",
  ADMIN: "bg-info/10 text-info border-info/25",
  USER: "bg-muted text-quiet border-border",
};

export const USER_SORT_COLUMNS = [
  { label: "First name", value: "firstName" },
  { label: "Last name", value: "lastName" },
  { label: "Email", value: "email" },
  { label: "Global role", value: "role" },
] as const;

export const USER_LIST_SORT_OPTIONS: { label: string; value: SortField }[] = [
  { label: "Created", value: "createdAt" },
  ...USER_SORT_COLUMNS,
];
