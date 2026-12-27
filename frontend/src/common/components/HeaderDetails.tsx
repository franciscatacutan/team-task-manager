import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { formatUserName } from "@/common/utils/formatUserName";
import { getInitials } from "@/common/utils/getInitials";

export function HeaderOwner({
  owner,
  truncate = false,
}: {
  owner?: { firstName: string; lastName: string; email: string } | null;
  truncate?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="h-8 w-8 border border-border">
        <AvatarFallback className="text-xs font-medium">
          {getInitials(owner)}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 space-y-0.5">
        <p className="text-xs font-medium text-muted-foreground">Owner</p>
        <p
          className={cn(
            "text-sm font-medium text-foreground",
            truncate && "truncate",
          )}
        >
          {formatUserName(owner)}
        </p>
        {owner?.email ? (
          <p
            className={cn(
              "text-xs text-muted-foreground",
              truncate && "truncate",
            )}
          >
            {owner.email}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function HeaderDetail({
  label,
  value,
  helper,
  action,
  truncate = false,
  icon: Icon,
}: {
  label: string;
  value: string;
  helper?: string;
  action?: ReactNode;
  truncate?: boolean;
  icon?: LucideIcon;
}) {
  return (
    <div className="min-w-0 border-l border-border pl-3">
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        {Icon ? <Icon className="h-3.5 w-3.5" /> : null}
        <span>{label}</span>
      </div>
      <p
        className={cn(
          "mt-0.5 text-sm font-medium text-foreground",
          truncate && "truncate",
        )}
      >
        {value}
      </p>
      {action}
      {helper ? (
        <p
          className={cn(
            "text-xs text-muted-foreground",
            truncate && "truncate",
          )}
        >
          {helper}
        </p>
      ) : null}
    </div>
  );
}
