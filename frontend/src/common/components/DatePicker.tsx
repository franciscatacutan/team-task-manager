import { useState, type ComponentProps } from "react";
import { format } from "date-fns";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props extends Pick<
  ComponentProps<typeof Button>,
  "id" | "aria-describedby" | "aria-invalid" | "aria-label"
> {
  value?: Date;
  onChange: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: (date: Date) => boolean;
  triggerDisabled?: boolean;
}

export default function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  disabled,
  triggerDisabled = false,
  "aria-label": label,
  ...controlProps
}: Props) {
  const [open, setOpen] = useState(false);
  const text = value ? format(value, "MMM d, yyyy") : placeholder;
  return (
    <Popover open={open && !triggerDisabled} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          {...controlProps}
          aria-label={label ? `${label}: ${text}` : undefined}
          type="button"
          disabled={triggerDisabled}
          variant="outline"
          className={cn(
            "h-auto min-h-10 w-full rounded-xl border-border/70 bg-background px-3 py-2 text-left font-normal shadow-none hover:bg-muted/20",
            !value && "text-muted-foreground",
          )}
        >
          <span className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden pr-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted/45 text-muted-foreground">
              <CalendarIcon className="h-3.5 w-3.5" />
            </span>
            <span className="min-w-0 text-sm leading-5">
              <span
                className={cn(
                  "block truncate",
                  value && "font-medium text-foreground",
                )}
              >
                {text}
              </span>
            </span>
          </span>

          <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-auto rounded-xl border-border/70 p-2 shadow-lg"
        align="start"
      >
        <Calendar
          mode="single"
          labels={{
            labelDayButton: (date, modifiers) =>
              [
                modifiers.today && "Today",
                format(date, "EEEE, MMMM d, yyyy"),
                modifiers.selected && "selected",
              ]
                .filter(Boolean)
                .join(", "),
          }}
          selected={value}
          defaultMonth={value}
          onSelect={onChange}
          autoFocus
          disabled={triggerDisabled || disabled}
        />
      </PopoverContent>
    </Popover>
  );
}
