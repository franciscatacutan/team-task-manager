import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Ref } from "react";
import type { ProjectStatus } from "../types/project.types";
import { cn } from "@/lib/utils";
import {
  ProjectStatusLabel,
  ProjectStatusStyles,
} from "../constants/projectStatus.constants";

interface Props {
  value: ProjectStatus;
  onChange: (status: ProjectStatus) => void;
  className?: string;
  disabled?: boolean;
  triggerRef?: Ref<HTMLButtonElement>;
}

export default function ProjectStatusSelector({
  value,
  onChange,
  className,
  disabled,
  triggerRef,
}: Props) {
  const statuses: ProjectStatus[] = ["ACTIVE", "COMPLETED", "ON_HOLD"];

  return (
    <Select
      disabled={disabled}
      value={value}
      onValueChange={(v) => onChange(v as ProjectStatus)}
    >
      <SelectTrigger
        ref={triggerRef}
        aria-label="Project status"
        className={cn(
          "h-10 w-full rounded-xl border-border/70 bg-background px-3 text-left text-sm font-medium shadow-none",
          className,
        )}
      >
        <SelectValue>
          <span className={ProjectStatusStyles[value]}>
            {ProjectStatusLabel[value]}
          </span>
        </SelectValue>
      </SelectTrigger>

      <SelectContent className="rounded-xl border-border/70">
        {statuses.map((status) => (
          <SelectItem key={status} value={status}>
            <span className={ProjectStatusStyles[status]}>
              {ProjectStatusLabel[status]}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
