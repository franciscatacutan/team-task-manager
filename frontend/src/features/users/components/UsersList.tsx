import { useIsMobile } from "@/common/hooks/useIsMobile";
import UserProfileLink from "./UserProfileLink";
import { canLinkProfile } from "../utils/profileNavigation";
import { canEditUser } from "../utils/userPermissions";
import {
  Archive,
  ArchiveRestore,
  ArrowUpDown,
  KeyRound,
  MoreHorizontal,
  PencilLine,
} from "lucide-react";
import type { SortField } from "@/common/types/sort.types";

import {
  TableHeader,
  TableRow,
  TableBody,
  TableCell,
  Table,
  TableHead,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import { SortHeader } from "@/common/components/toolbar/SortHeader";
import type { User } from "../types/user.types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  USER_SORT_COLUMNS,
  USER_ROLE_LABEL,
  USER_ROLE_STYLES,
} from "../constants/user.constants";

interface Props {
  users: User[];
  currentUser?: User;
  isLoading: boolean;

  editUser: (user: User) => void;
  resetPassword: (user: User) => void;

  onEditUser: () => void;
  onResetPassword: () => void;
  onAccountLifecycle?: (user: User) => void;

  sortField: SortField;
  sortOrder: "asc" | "desc";
  onSort: (field: SortField) => void;

  onClearFilters: () => void;
  hasActiveFilters: boolean;
}

function roleBadge(user: User) {
  return (
    <div
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${USER_ROLE_STYLES[user.role]}`}
    >
      {USER_ROLE_LABEL[user.role]}
    </div>
  );
}

export default function UsersList({
  users,
  currentUser,
  isLoading,
  onClearFilters,
  hasActiveFilters,

  editUser,
  resetPassword,
  onEditUser,
  onResetPassword,
  onAccountLifecycle,

  sortField,
  sortOrder,
  onSort,
}: Props) {
  const mobile = useIsMobile();
  function actions(user: User) {
    if (
      !currentUser ||
      user.id === currentUser.id ||
      !canEditUser(currentUser, user)
    )
      return null;
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            aria-label={`Actions for ${user.firstName} ${user.lastName}`}
            size="sm"
            variant="ghost"
            className="size-11 md:size-8 rounded-full p-0"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-fit">
          {!user.archivedAt && (
            <>
              <DropdownMenuItem
                onClick={() => {
                  editUser(user);
                  onEditUser();
                }}
                className="text-muted-foreground"
              >
                <PencilLine className="h-3.5 w-3.5" />
                Edit User
              </DropdownMenuItem>
              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={() => {
                  resetPassword(user);
                  onResetPassword();
                }}
                className="text-muted-foreground"
              >
                <KeyRound className="h-3.5 w-3.5" />
                Reset password
              </DropdownMenuItem>
            </>
          )}
          {onAccountLifecycle && (
            <>
              {!user.archivedAt && <DropdownMenuSeparator />}
              <DropdownMenuItem
                variant={user.archivedAt ? "default" : "destructive"}
                onSelect={() => onAccountLifecycle(user)}
              >
                {user.archivedAt ? <ArchiveRestore /> : <Archive />}
                {user.archivedAt ? "Restore user" : "Archive user"}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
  if (mobile && isLoading) return <p role="status">Loading users…</p>;
  if (mobile && users.length)
    return (
      <ul
        aria-label="Users"
        className="list-frame divide-y rounded-xl border border-border bg-card text-sm shadow-panel"
      >
        {users.map((user) => (
          <li
            key={user.id}
            className="flex items-start justify-between gap-2 p-3"
          >
            <div className="min-w-0 space-y-1.5 [overflow-wrap:anywhere]">
              <UserProfileLink
                user={user}
                enabled={canLinkProfile(currentUser, user.id)}
              />
              <p className="text-xs text-muted-foreground">{user.email}</p>
              <div className="flex flex-wrap items-center gap-2">
                {roleBadge(user)}
                {user.archivedAt && (
                  <span className="text-xs font-medium text-muted-foreground">
                    Archived
                  </span>
                )}
              </div>
            </div>
            {actions(user)}
          </li>
        ))}
      </ul>
    );
  return (
    <>
      {isLoading ? (
        <div className="list-fill flex flex-col">
          <div className="list-frame flex h-full min-h-0 overflow-hidden rounded-xl border border-border bg-card shadow-panel">
            <Table scrollLabel="Users table">
              <TableHeader className="sticky top-0 z-10 bg-muted border-b border-border">
                <TableRow className="hover:bg-transparent">
                  {USER_SORT_COLUMNS.map(({ value: field, label }) => (
                    <TableHead key={field} className="px-4 py-3">
                      <span className="inline-flex items-center gap-2">
                        {label}
                        <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground opacity-40" />
                      </span>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {Array.from({ length: 10 }).map((_, index) => (
                  <TableRow key={index} className="hover:bg-transparent">
                    {USER_SORT_COLUMNS.map(({ value: key }) => (
                      <TableCell key={key} className="px-4 py-4">
                        <div className="h-4 w-40 animate-pulse rounded-md bg-muted" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : users.length > 0 ? (
        <div className="list-fill flex flex-col h-full min-h-0">
          <div className="list-frame flex min-h-0 min-w-0 flex-1 overflow-hidden rounded-xl border border-border bg-card shadow-panel">
            <Table scrollLabel="Users table">
              <TableHeader className="sticky top-0 z-10 bg-muted border-b border-border">
                <TableRow className="hover:bg-transparent">
                  {USER_SORT_COLUMNS.map(({ value: field, label }) => (
                    <SortHeader
                      key={field}
                      label={label}
                      field={field}
                      sortField={sortField}
                      order={sortOrder}
                      onSort={onSort}
                    />
                  ))}
                  <TableHead className="px-4 py-3">
                    <span className="text-muted-foreground ">Action</span>
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {users.map((user) => {
                  return (
                    <TableRow
                      key={user.id}
                      className="group transition-colors hover:bg-accent/50"
                    >
                      <TableCell className="px-4 py-3">
                        <div className="truncate">
                          <UserProfileLink
                            user={user}
                            enabled={canLinkProfile(currentUser, user.id)}
                          >
                            {user.firstName}
                          </UserProfileLink>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <div className="font-medium truncate">
                          {user.lastName}
                        </div>
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        <div className="truncate">{user.email}</div>
                        {user.archivedAt && (
                          <span className="text-xs font-medium text-muted-foreground">
                            Archived
                          </span>
                        )}
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        {roleBadge(user)}
                      </TableCell>

                      <TableCell className="px-5 py-3">
                        {actions(user)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-border/70 bg-background/75 px-6 py-16 text-center">
          <h2 className="text-lg font-semibold text-foreground">
            {hasActiveFilters ? "No matching users" : "No users yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {hasActiveFilters
              ? "Try clearing the search or filters to see more users."
              : "Users will appear here once accounts are created."}
          </p>
          {hasActiveFilters && (
            <Button
              variant="outline"
              className="mt-6 rounded-xl"
              onClick={onClearFilters}
            >
              Clear filters
            </Button>
          )}
        </div>
      )}
    </>
  );
}
