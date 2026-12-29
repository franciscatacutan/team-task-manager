import { Link } from "react-router";
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface Props {
  title: string;
  value: string;
  icon?: LucideIcon;
  to: string;
}

export default function OverviewCard({ title, value, icon: Icon, to }: Props) {
  return (
    <Link
      to={to}
      className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
    >
      <Card className="h-full transition-shadow group-hover:shadow-raised group-hover:ring-primary/50">
        <CardContent className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-sm font-medium text-muted-foreground group-hover:text-primary">
              {title}
            </h3>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
          </div>
          {Icon && (
            <Icon
              aria-hidden="true"
              className="size-5 shrink-0 text-muted-foreground group-hover:text-primary"
            />
          )}
        </CardContent>
      </Card>
    </Link>
  );
}
