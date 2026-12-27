import { useRef, useState } from "react";
import { ListTodo, Plus } from "lucide-react";
import { Link, NavLink } from "react-router";
import { Button } from "../components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../components/ui/dropdown-menu";

import { useAuth } from "../features/auth/hooks/useAuth";

import UserMenu from "./UserMenu";
import { useWorkspaceContext } from "../common/hooks/useWorkspaceContext";
import { CreateProjectModal } from "../features/projects/components/CreateProjectModal";
import { CreateTaskModal } from "../features/tasks/components/CreateTaskModal";
import { CreateTeamModal } from "../features/teams/components/CreateTeamModal";
import AppBreadcrumbs from "../common/components/AppBreadcrumbs";
import NotificationCenter from "../features/notifications/components/NotificationCenter";

export default function TopBar() {
  const { logout, isLoggingOut } = useAuth();
  const {
    teamKey,
    projectKey,
    teamKeyPresent,
    projectKeyPresent,
    permissions,
  } = useWorkspaceContext();

  const createTrigger = useRef<HTMLButtonElement>(null);
  const afterMenuClose = useRef<(() => void) | null>(null);
  const [openTeam, setOpenTeam] = useState(false);
  const [openProject, setOpenProject] = useState(false);
  const [openTask, setOpenTask] = useState(false);

  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-background px-3 shadow-xs sm:px-4">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <Link
            to="/teams"
            aria-label="Team Task Manager"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-semibold tracking-tight text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring sm:h-9 sm:w-auto sm:px-2"
          >
            <img
              src={import.meta.env.BASE_URL + "team-task-manager.svg"}
              alt=""
              width={26}
              height={26}
            />
            <span className="hidden sm:inline md:max-lg:hidden">
              Team Task Manager
            </span>
          </Link>
          <NavLink
            to="/my-work"
            aria-label="My Work"
            title="My Work"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center gap-2 rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground sm:h-9 sm:w-auto sm:px-3"
          >
            <ListTodo aria-hidden="true" className="h-4 w-4" />
            <span className="hidden sm:inline">My Work</span>
          </NavLink>
          <AppBreadcrumbs />
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {(permissions.canCreateTeam ||
            permissions.canCreateProject ||
            permissions.canCreateTask) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  ref={createTrigger}
                  aria-label="Create"
                  title="Create"
                  className="h-11 w-11 gap-2 rounded-lg px-0 sm:h-9 sm:w-auto sm:px-3.5"
                >
                  <Plus aria-hidden="true" className="h-4 w-4" />
                  <span className="hidden sm:inline">Create</span>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-52 rounded-lg"
                onCloseAutoFocus={(event) => {
                  // Close the menu before the dialog captures the persistent Create button.
                  const open = afterMenuClose.current;
                  if (!open) return;
                  afterMenuClose.current = null;
                  event.preventDefault();
                  createTrigger.current?.focus();
                  open();
                }}
              >
                {permissions.canCreateTeam && (
                  <DropdownMenuItem
                    className="min-h-11 rounded-lg sm:min-h-9"
                    onSelect={() => {
                      afterMenuClose.current = () => setOpenTeam(true);
                    }}
                  >
                    Create team
                  </DropdownMenuItem>
                )}
                {permissions.canCreateProject && teamKeyPresent && (
                  <DropdownMenuItem
                    className="min-h-11 rounded-lg sm:min-h-9"
                    onSelect={() => {
                      afterMenuClose.current = () => setOpenProject(true);
                    }}
                  >
                    Create project
                  </DropdownMenuItem>
                )}
                {permissions.canCreateTask && projectKeyPresent && (
                  <DropdownMenuItem
                    className="min-h-11 rounded-lg sm:min-h-9"
                    onSelect={() => {
                      afterMenuClose.current = () => setOpenTask(true);
                    }}
                  >
                    Create task
                  </DropdownMenuItem>
                )}
                {permissions.canCreateProject &&
                  teamKeyPresent &&
                  !projectKeyPresent && (
                    <p className="border-t px-2 py-2 text-xs text-muted-foreground">
                      Open a project to create a task.
                    </p>
                  )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {import.meta.env.MODE !== "demo" && <NotificationCenter />}

          {import.meta.env.MODE === "demo" ? (
            <button
              type="button"
              className="rounded-lg border border-border px-3 py-2 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              onClick={() => void logout()}
            >
              Reset demo
            </button>
          ) : (
            <UserMenu onLogout={logout} isLoggingOut={isLoggingOut} />
          )}
        </div>
      </div>

      <CreateTeamModal open={openTeam} onOpenChange={setOpenTeam} />

      {teamKey && (
        <CreateProjectModal
          teamKey={teamKey}
          open={openProject}
          onOpenChange={setOpenProject}
        />
      )}

      {teamKey && projectKey && (
        <CreateTaskModal
          teamKey={teamKey}
          projectKey={projectKey}
          open={openTask}
          onOpenChange={setOpenTask}
        />
      )}
    </>
  );
}
