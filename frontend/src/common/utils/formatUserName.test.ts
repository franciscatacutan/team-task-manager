import { expect, it } from "vitest";
import { formatFullName, formatUserName } from "./formatUserName";
import { getInitials } from "./getInitials";

const user = {
  firstName: "Maya",
  lastName: "Reyes",
  email: "maya@example.com",
};

it("formats names and initials with either or both names available", () => {
  expect(formatUserName(user)).toBe("Maya Reyes");
  expect(getInitials(user)).toBe("MR");
  const single = { ...user, firstName: "" };
  expect(formatFullName(single)).toBe("Reyes");
  expect(getInitials(single)).toBe("R");
  expect(formatFullName({ ...user, lastName: "" })).toBe("Maya");
});

it("keeps email out of name-only activity labels", () => {
  const unnamed = { ...user, firstName: "", lastName: "" };
  expect(formatFullName(unnamed)).toBe("");
  expect(formatUserName(unnamed)).toBe(user.email);
  expect(getInitials(unnamed)).toBe("?");
  expect(getInitials(unnamed, "")).toBe("");
});

it("preserves missing-user labels for different screens", () => {
  expect(formatUserName(null)).toBe("");
  expect(formatUserName(undefined, "Unknown user")).toBe("Unknown user");
  expect(formatUserName(null, "System")).toBe("System");
  expect(getInitials(null, "U")).toBe("U");
});
