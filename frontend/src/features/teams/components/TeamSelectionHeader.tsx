import CreateButton from "@/common/components/CreateButton";

interface Props {
  totalTeam: number;
  canCreateTeam: boolean;
  setOpen: () => void;
}

export default function TeamSelectionHeader({
  totalTeam,
  canCreateTeam,
  setOpen,
}: Props) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-panel sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Choose a team
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              {canCreateTeam
                ? "Open a team or create a new one."
                : "Open a team to view its projects and tasks."}
            </p>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto">
          <div className="flex shrink-0 items-center gap-3 rounded-xl border px-4 py-2 text-sm">
            <div className="text-xl font-semibold tracking-tight text-foreground">
              {totalTeam}
            </div>
            <div className="text-sm font-medium text-muted-foreground">
              {totalTeam === 1 ? "Team" : "Teams"}
            </div>
          </div>

          {canCreateTeam && (
            <CreateButton
              entity="team"
              className="flex-1 sm:flex-none"
              onClick={setOpen}
            />
          )}
        </div>
      </div>
    </section>
  );
}
