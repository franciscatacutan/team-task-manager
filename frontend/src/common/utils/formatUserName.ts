type Name = { firstName: string; lastName: string };

export function formatFullName(user: Name) {
  return `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
}

export function formatUserName(
  user: (Name & { email: string }) | null | undefined,
  missing = "",
) {
  return user ? formatFullName(user) || user.email : missing;
}
