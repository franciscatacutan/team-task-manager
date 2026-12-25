import type { LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  formatNumber,
  formatPercent,
  clampPercent,
} from "@/common/utils/insightFormat";

export function KpiTile({
  title,
  value,
  detail,
  icon: Icon,
  tone,
  to,
}: {
  title: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: "emerald" | "rose" | "sky" | "slate" | "violet";
  to?: string;
}) {
  const toneClassName = {
    emerald: "border-emerald-200 bg-emerald-50 text-emerald-700",
    rose: "border-rose-200 bg-rose-50 text-rose-700",
    sky: "border-sky-200 bg-sky-50 text-sky-700",
    slate: "border-slate-200 bg-slate-50 text-slate-700",
    violet: "border-violet-200 bg-violet-50 text-violet-700",
  }[tone];

  const card = (
    <Card
      className={cn(
        "h-full border-border/60 bg-background/92",
        to && "transition-colors group-hover:border-primary/60",
      )}
    >
      <CardContent className="space-y-3 p-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-muted-foreground">
              {title}
            </p>
            <div className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
              {value}
            </div>
          </div>

          <div className={cn("rounded-xl border p-2", toneClassName)}>
            <Icon className="h-4 w-4" />
          </div>
        </div>

        <p className="text-xs leading-5 text-muted-foreground">{detail}</p>
        {to && (
          <p className="text-xs font-medium text-primary">View overdue tasks</p>
        )}
      </CardContent>
    </Card>
  );

  return to ? (
    <Link
      to={to}
      aria-label={`View overdue tasks (${value})`}
      className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {card}
    </Link>
  ) : (
    card
  );
}

export function ProgressSummary({
  label,
  value,
  total,
  percent,
  accentClassName,
}: {
  label: string;
  value: number;
  total: number;
  percent: number;
  accentClassName: string;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-foreground">{label}</span>
        <span className="text-muted-foreground">
          {formatNumber(value)} / {formatNumber(total)}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={cn("h-full rounded-full", accentClassName)}
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="text-xs text-muted-foreground">
        {formatPercent(percent)} completion rate
      </div>
    </div>
  );
}

function MetricRow({
  label,
  value,
  markerClassName,
}: {
  label: string;
  value: number;
  markerClassName: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/10 px-3 py-2 text-sm">
      <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
        <span
          className={cn("h-2 w-2 shrink-0 rounded-full", markerClassName)}
        />
        <span className="truncate">{label}</span>
      </span>
      <span className="font-semibold text-foreground">
        {formatNumber(value)}
      </span>
    </div>
  );
}

const taskSegments = [
  { key: "todo", label: "To Do", className: "bg-slate-400" },
  { key: "inProgress", label: "In Progress", className: "bg-sky-500" },
  { key: "inReview", label: "In Review", className: "bg-violet-500" },
  { key: "onHold", label: "On Hold", className: "bg-amber-500" },
  { key: "done", label: "Done", className: "bg-emerald-500" },
  { key: "cancelled", label: "Cancelled", className: "bg-rose-500" },
] as const;

type TaskCounts = Record<
  (typeof taskSegments)[number]["key"] | "total",
  number
>;

export function TaskFlow({
  tasks,
  completionRate,
}: {
  tasks: TaskCounts;
  completionRate: number;
}) {
  return (
    <>
      <ProgressSummary
        label="Tasks done"
        value={tasks.done}
        total={tasks.total}
        percent={clampPercent(completionRate)}
        accentClassName="bg-emerald-500"
      />

      <div className="h-3 overflow-hidden rounded-full bg-muted">
        {taskSegments.map((segment) => {
          const value = tasks[segment.key];
          const width = tasks.total === 0 ? 0 : (value / tasks.total) * 100;

          return (
            <div
              key={segment.key}
              className={cn("inline-block h-full", segment.className)}
              style={{ width: `${width}%` }}
            />
          );
        })}
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {taskSegments.map((segment) => (
          <MetricRow
            key={segment.key}
            label={segment.label}
            value={tasks[segment.key]}
            markerClassName={segment.className}
          />
        ))}
      </div>
    </>
  );
}
