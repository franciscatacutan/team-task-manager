export function getInitials(
  user?: { firstName: string; lastName: string } | null,
) {
  const first = user?.firstName?.[0] ?? "";
  const last = user?.lastName?.[0] ?? "";
  return `${first}${last}` || "?";
}
