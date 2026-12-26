export default function ArchiveBadge({ archived }: { archived: boolean }) {
  if (!archived) return null;
  return (
    <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-quiet">
      Archived
    </span>
  );
}
