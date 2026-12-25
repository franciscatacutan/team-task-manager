import QueryFailure from "@/common/components/QueryFailure";
import { KpiTile, TaskFlow } from "@/common/components/InsightMetrics";
import { formatNumber, formatPercent } from "@/common/utils/insightFormat";
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Gauge,
  ListChecks,
  TimerReset,
} from "lucide-react";

import { Badge } from "../../../components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { formatDate } from "../../../common/utils/dateFormatter";
import { cn } from "../../../lib/utils";
import type { ProjectInsights } from "../types/projectInsights.types";
import {
  ProjectStatusLabel,
  ProjectStatusStyles,
} from "../utils/project.constants";

interface Props {
  insights?: ProjectInsights;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => unknown;
  overdueTasksPath?: string;
}

export default function ProjectInsightsDashboard({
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
          <CardTitle className="text-base">Project KPIs</CardTitle>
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
          <CardTitle className="text-base">Project KPIs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl border border-dashed border-border/70 bg-muted/15 px-4 py-6 text-sm text-muted-foreground">
            Project insights are unavailable right now.
          </div>
        </CardContent>
      </Card>
    );
  }

  const openTasks = Math.max(
    0,
    insights.tasks.total - insights.tasks.done - insights.tasks.cancelled,
  );
  const urgentTasks =
    insights.tasks.highPriority + insights.tasks.criticalPriority;
  const dueSignal = getDueSignal(insights);
  const lastGenerated = new Date(insights.generatedAt).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <section className="space-y-4 rounded-2xl border border-border/60 bg-linear-to-br from-background via-background to-muted/20 p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Project KPIs
          </h2>
          <p className="text-sm text-muted-foreground">
            Delivery health, task flow, deadlines, and 7-day signals.
          </p>
        </div>

        <span className="text-xs text-muted-foreground">
          Generated {lastGenerated}
        </span>
      </div>

      <section className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-4">
        <KpiTile
          title="Completion"
          value={formatPercent(insights.flow.completionRatePercent)}
          detail={`${formatNumber(insights.flow.completedLast7Days)} ${insights.flow.completedLast7Days === 1 ? "task" : "tasks"} done in 7 days`}
          icon={CheckCircle2}
          tone="emerald"
        />
        <KpiTile
          title="Open tasks"
          value={formatNumber(openTasks)}
          detail={`${formatNumber(insights.tasks.total)} total project ${insights.tasks.total === 1 ? "task" : "tasks"}`}
          icon={ListChecks}
          tone="sky"
        />
        <KpiTile
          title="Overdue"
          value={formatNumber(insights.tasks.overdue)}
          detail={`${formatNumber(urgentTasks)} high or critical priority`}
          icon={AlertTriangle}
          tone={insights.tasks.overdue > 0 ? "rose" : "slate"}
          to={overdueTasksPath}
        />
        <KpiTile
          title="Cycle time"
          value={`${formatNumber(insights.flow.averageCycleTimeHours)}h`}
          detail="Average from completed tasks"
          icon={Clock3}
          tone="violet"
        />
      </section>

      <section className="grid gap-3 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <Card className="border-border/60 bg-background/92">
          <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
            <CardTitle className="text-base">Task Flow</CardTitle>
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
            <CardTitle className="text-base">Delivery Plan</CardTitle>
            <CalendarClock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>

          <CardContent className="space-y-3">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/10 px-3 py-2.5">
              <span className="text-xs font-medium text-muted-foreground">
                Status
              </span>
              <Badge
                variant="outline"
                className={cn(
                  "rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em]",
                  ProjectStatusStyles[insights.status],
                )}
              >
                {ProjectStatusLabel[insights.status]}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <DetailMetric
                label="Planned start"
                value={formatDate(
                  insights.plannedStartDay ?? insights.plannedStartDate,
                )}
              />
              <DetailMetric
                label="Planned due"
                value={formatDate(
                  insights.plannedDueDay ?? insights.plannedDueDate,
                )}
              />
              <DetailMetric
                label="Actual start"
                value={formatDate(insights.actualStartDate)}
              />
              <DetailMetric
                label="Completed"
                value={formatDate(insights.actualCompletionDate)}
              />
            </div>

            <div
              className={cn(
                "rounded-xl border px-3 py-2.5",
                dueSignal.className,
              )}
            >
              <div className="flex items-center gap-2 text-xs font-medium">
                <TimerReset className="h-3.5 w-3.5" />
                Schedule signal
              </div>
              <div className="mt-1 text-lg font-semibold">
                {dueSignal.label}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card className="border-border/60 bg-background/92">
        <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
          <CardTitle className="text-base">Activity Signals</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>

        <CardContent className="grid gap-2 sm:grid-cols-3">
          <DetailMetric
            label="Activity events"
            value={formatNumber(insights.activity.activityEventsLast7Days)}
            hint="Last 7 days"
          />
          <DetailMetric
            label="Audit logs"
            value={formatNumber(insights.activity.auditEventsLast7Days)}
            hint="Last 7 days"
          />
          <DetailMetric
            label="System events"
            value={formatNumber(insights.activity.systemEventsLast7Days)}
            hint="Last 7 days"
          />
        </CardContent>
      </Card>
    </section>
  );
}

function getDueSignal(insights: ProjectInsights) {
  const dueDate = insights.plannedDueDay ?? insights.plannedDueDate;
  const completed =
    insights.status === "COMPLETED" || Boolean(insights.actualCompletionDate);

  if (completed && (!dueDate || !insights.actualCompletionDate)) {
    return {
      label: "Completed",
      className: "border-slate-200 bg-slate-50 text-slate-700",
    };
  }

  if (completed) {
    return {
      label: insights.health.completedOnTime
        ? "Completed on time"
        : "Completed late",
      className: insights.health.completedOnTime
        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
        : "border-amber-200 bg-amber-50 text-amber-700",
    };
  }

  if (!dueDate) {
    return {
      label: "No due date",
      className: "border-slate-200 bg-slate-50 text-slate-700",
    };
  }

  const days = Math.abs(insights.health.daysUntilDue);
  const dayLabel = days === 1 ? "day" : "days";
  if (insights.health.overdue) {
    return {
      label: `${days} ${dayLabel} overdue`,
      className: "border-rose-200 bg-rose-50 text-rose-700",
    };
  }

  if (insights.health.daysUntilDue === 0) {
    return {
      label: "Due today",
      className: "border-amber-200 bg-amber-50 text-amber-700",
    };
  }

  return {
    label: `${days} ${dayLabel} remaining`,
    className: "border-sky-200 bg-sky-50 text-sky-700",
  };
}

function DetailMetric({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-muted/10 px-3 py-2.5">
      <div className="truncate text-xs font-medium text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 truncate text-sm font-semibold text-foreground">
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}
