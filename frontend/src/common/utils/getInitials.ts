export function getInitials(
  user?: { firstName: string; lastName: string } | null,
  fallback = "?",
) {
  const first = user?.firstName?.[0] ?? "";
  const last = user?.lastName?.[0] ?? "";
  return `${first}${last}` || fallback;
}
