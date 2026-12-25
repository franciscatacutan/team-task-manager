import QueryFailure from "@/common/components/QueryFailure";
import {
  KpiTile,
  TaskFlow,
  ProgressSummary,
} from "@/common/components/InsightMetrics";
import {
  formatNumber,
  formatPercent,
  clampPercent,
} from "@/common/utils/insightFormat";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Gauge,
  ListChecks,
  TrendingUp,
  Users,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import type { TeamInsights } from "../types/teamInsights.types";

interface Props {
  insights?: TeamInsights;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => unknown;
  overdueTasksPath?: string;
}

export default function TeamInsightsDashboard({
  insights,
  isLoading,
  isError,
  onRetry,
  overdueTasksPath,
}: Props) {
  if (isLoading) {
    return (
      <Card className="border-border/60 bg-background/92">
        <CardHeader>
          <CardTitle className="text-base">Team KPIs</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl border border-border/60 bg-muted/30"
            />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (isError && onRetry)
    return <QueryFailure label="insights" onRetry={onRetry} />;
  if (isError || !insights) {
    return (
      <Card className="border-border/60 bg-background/92">
        <CardHeader>
          <CardTitle className="text-base">Team KPIs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-dashed border-border/70 bg-muted/15 px-4 py-6 text-sm text-muted-foreground">
            Team insights are unavailable right now.
          </div>
        </CardContent>
      </Card>
    );
  }

  const openTasks = insights.health.openTasks;
  const urgentTasks =
    insights.tasks.highPriority + insights.tasks.criticalPriority;
  const projectCompletion = clampPercent(
    insights.projects.completionRatePercent,
  );
  const lastGenerated = new Date(insights.generatedAt).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <section className="space-y-4 rounded-2xl border border-border/60 bg-linear-to-br from-background via-background to-muted/20 p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">Team KPIs</h2>
          <p className="text-sm text-muted-foreground">
            Flow, workload, project health, and 7-day activity.
          </p>
        </div>

        <span className="text-xs text-muted-foreground">
          Generated {lastGenerated}
        </span>
      </div>

      <section className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-4">
        <KpiTile
          title="Task completion"
          value={formatPercent(insights.flow.completionRatePercent)}
          detail={`${formatNumber(insights.flow.completedLast7Days)} done in 7 days`}
          icon={CheckCircle2}
          tone="emerald"
        />
        <KpiTile
          title="Open workload"
          value={formatNumber(openTasks)}
          detail={`${formatNumber(insights.health.openTasksPerMember)} open per member`}
          icon={ListChecks}
          tone="sky"
        />
        <KpiTile
          title="Overdue tasks"
          value={formatNumber(insights.health.overdueTasks)}
          detail={`${formatNumber(urgentTasks)} high or critical across the team`}
          to={overdueTasksPath}
          icon={AlertTriangle}
          tone={insights.health.overdueTasks > 0 ? "rose" : "slate"}
        />
        <KpiTile
          title="Cycle time"
          value={`${formatNumber(insights.flow.averageCycleTimeHours)}h`}
          detail="Average from completed tasks"
          icon={Clock3}
          tone="violet"
        />
      </section>

      <section className="grid gap-3 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <Card className="border-border/60 bg-background/92">
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
            <div>
              <CardTitle className="text-base">Task Flow</CardTitle>
            </div>
            <Gauge className="h-4 w-4 text-muted-foreground" />
          </CardHeader>

          <CardContent className="space-y-4">
            <TaskFlow
              tasks={insights.tasks}
              completionRate={insights.flow.completionRatePercent}
            />
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-background/92">
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
            <div>
              <CardTitle className="text-base">Portfolio</CardTitle>
            </div>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>

          <CardContent className="space-y-4">
            <ProgressSummary
              label="Projects completed"
              value={insights.projects.completed}
              total={insights.projects.total}
              percent={projectCompletion}
              accentClassName="bg-cyan-500"
            />

            <div className="grid grid-cols-3 gap-2">
              <MiniMetric label="Active" value={insights.projects.active} />
              <MiniMetric label="On hold" value={insights.projects.onHold} />
              <MiniMetric
                label="Done 7d"
                value={insights.projects.completedLast7Days}
              />
            </div>

            <div className="rounded-xl border border-border/60 bg-muted/15 px-3 py-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Users className="h-3.5 w-3.5" />
                Active projects per member
              </div>
              <div className="mt-1 text-lg font-semibold text-foreground">
                {formatNumber(insights.health.activeProjectsPerMember)}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <Card className="border-border/60 bg-background/92">
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
            <CardTitle className="text-base">Membership</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>

          <CardContent className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <MiniMetric label="Total" value={insights.membership.total} />
            <MiniMetric label="Owners" value={insights.membership.owners} />
            <MiniMetric label="Admins" value={insights.membership.admins} />
            <MiniMetric label="Members" value={insights.membership.members} />
          </CardContent>
        </Card>

        <Card className="border-border/60 bg-background/92">
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
            <CardTitle className="text-base">Activity Signals</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>

          <CardContent className="grid grid-cols-3 gap-2">
            <MiniMetric
              label="Activity"
              value={insights.activity.activityEventsLast7Days}
            />
            <MiniMetric
              label="Audit"
              value={insights.activity.auditEventsLast7Days}
            />
            <MiniMetric
              label="System"
              value={insights.activity.systemEventsLast7Days}
            />
          </CardContent>
        </Card>
      </section>
    </section>
  );
}

function MiniMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/10 px-3 py-2.5">
      <div className="truncate text-xs font-medium text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 text-lg font-semibold text-foreground">
        {formatNumber(value)}
      </div>
    </div>
  );
}
