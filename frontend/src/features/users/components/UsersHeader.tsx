import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { UsersRound, Shield } from "lucide-react";
import type { User } from "../types/user.types";
import type { UserRole } from "../types/userRole.types";

interface Props {
  users: User[];
}

export default function UsersHeader({ users }: Props) {
  function countByRole(users: User[], role: UserRole) {
    return users.filter((user) => user.role === role).length;
  }
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-panel sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            <UsersRound className="h-3.5 w-3.5" />
            User management
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Manage people and access
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Update account details, reset passwords, and manage global roles
            from one place.
          </p>
        </div>

        <div className="border-t pt-3 sm:hidden">
          <p className="mb-2 text-xs text-muted-foreground">On this page</p>
          <dl className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
            {[
              ["Users", users.length],
              ["Admins", countByRole(users, "ADMIN")],
              ["Super admins", countByRole(users, "SUPER_ADMIN")],
            ].map(([label, count]) => (
              <div
                key={label}
                className="flex flex-col-reverse justify-end gap-1"
              >
                <dt>{label}</dt>
                <dd className="font-semibold text-base text-foreground">
                  {count}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="hidden flex-1 gap-3 sm:grid sm:grid-cols-3">
          <Card
            size="sm"
            className="border-border/60 bg-background/95 shadow-panel"
          >
            <CardHeader className="gap-2">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <UsersRound className="h-3.5 w-3.5" />
                Users on this page
              </div>
              <CardTitle className="text-xl font-semibold">
                {users.length}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card
            size="sm"
            className="border-border/60 bg-background/95 shadow-panel"
          >
            <CardHeader className="gap-2">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <Shield className="h-3.5 w-3.5" />
                Global admins on this page
              </div>
              <CardTitle className="text-xl font-semibold">
                {countByRole(users, "ADMIN")}
              </CardTitle>
            </CardHeader>
          </Card>

          <Card
            size="sm"
            className="border-border/60 bg-background/95 shadow-panel"
          >
            <CardHeader className="gap-2">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <Shield className="h-3.5 w-3.5" />
                Super admins on this page
              </div>
              <CardTitle className="text-xl font-semibold">
                {countByRole(users, "SUPER_ADMIN")}
              </CardTitle>
            </CardHeader>
          </Card>
        </div>
      </div>
    </section>
  );
}
