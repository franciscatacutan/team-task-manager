import { lazy } from "react";
import RouteContent from "./RouteContent";
import {
  HashRouter,
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router";

import AuthPage from "../pages/AuthPage";
import ErrorPage from "../pages/ErrorPage";

import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

import { useThemePreference } from "../features/settings/hooks/useThemePreference";

const TeamSelectionPage = lazy(() => import("../pages/TeamSelectionPage"));
const ProfilePage = lazy(() => import("../pages/ProfilePage"));
const SettingsPage = lazy(() => import("../pages/SettingsPage"));
const UsersPage = lazy(() => import("../pages/UsersPage"));
const TaskDetailsPage = lazy(() => import("@/pages/TaskDetailsPage"));
const MyWorkPage = lazy(() => import("@/pages/MyWorkPage"));
const ProjectDetails = lazy(
  () => import("../features/projects/components/ProjectDetails"),
);
const ProjectsView = lazy(
  () => import("../features/projects/components/ProjectsView"),
);
const WorkspaceLayout = lazy(
  () => import("../layout/workspace/WorkspaceLayout"),
);
const TeamOverview = lazy(
  () => import("../features/teams/components/TeamOverview"),
);
const TeamMembersPage = lazy(
  () => import("../features/teams/components/MembersView"),
);
const AppLayout = lazy(() => import("../layout/AppLayout"));
const TeamActivity = lazy(
  () => import("../features/teams/components/TeamActivity"),
);
const TeamInsightsPage = lazy(
  () => import("../features/teams/components/TeamInsightsPage"),
);
const TeamOverdueTasksPage = lazy(
  () => import("@/features/teams/components/TeamOverdueTasksPage"),
);
const TeamInsightsAccess = lazy(
  () => import("@/features/teams/components/TeamInsightsAccess"),
);

const demo = import.meta.env.MODE === "demo";
const Router = demo ? HashRouter : BrowserRouter;
export default function AppRoutes() {
  useThemePreference();

  return (
    <Router>
      <RouteContent>
        <Routes>
          <Route
            path="/login"
            element={
              demo ? (
                <Navigate to="/teams" replace />
              ) : (
                <PublicRoute>
                  <AuthPage />
                </PublicRoute>
              )
            }
          />
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route
              path="/teams"
              element={
                <ProtectedRoute>
                  <TeamSelectionPage />
                </ProtectedRoute>
              }
            />
            <Route path="/my-work" element={<MyWorkPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route
              path="/settings"
              element={
                demo ? <Navigate to="/teams" replace /> : <SettingsPage />
              }
            />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/users/:userId" element={<ProfilePage />} />

            <Route
              path="/teams/:teamKey"
              element={
                <ProtectedRoute>
                  <WorkspaceLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<TeamOverview />} />
              <Route path="projects" element={<ProjectsView />} />
              <Route path="members" element={<TeamMembersPage />} />
              <Route path="activity" element={<TeamActivity />} />
              <Route element={<TeamInsightsAccess />}>
                <Route path="insights" element={<TeamInsightsPage />} />
                <Route
                  path="insights/overdue"
                  element={<TeamOverdueTasksPage />}
                />
              </Route>
              <Route path="projects/:projectKey" element={<ProjectDetails />} />

              <Route
                path="projects/:projectKey/tasks/:taskNumber"
                element={<TaskDetailsPage />}
              />
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/teams" replace />} />

          <Route path="*" element={<ErrorPage />} />
        </Routes>
      </RouteContent>
    </Router>
  );
}
