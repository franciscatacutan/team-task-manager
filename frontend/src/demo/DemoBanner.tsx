import { useThemePreference } from "@/features/settings/hooks/useThemePreference";

export default function DemoBanner() {
  const { theme, setTheme, isTemporary } = useThemePreference();
  return (
    <div className="flex shrink-0 items-center justify-between gap-2 border-b bg-muted/60 px-3 py-1 text-xs text-foreground sm:px-4">
      <div>
        <strong>Interactive demo</strong>
        <span className="hidden sm:inline">
          {" "}
          · Sample data only · Changes stay in this tab
        </span>
        <span className="sm:hidden"> · Sample data</span>
        {isTemporary && (
          <span role="status" className="block text-warning">
            Theme lasts until reload
          </span>
        )}
      </div>
      <label className="flex items-center gap-2">
        <span className="sr-only sm:not-sr-only">Theme</span>
        <select
          value={theme}
          onChange={(event) => {
            const choice = event.currentTarget.value;
            if (choice === "system" || choice === "light" || choice === "dark")
              setTheme(choice);
          }}
          className="h-8 rounded-md border border-input bg-background px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
    </div>
  );
}
