import { render, screen, fireEvent } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import DemoBanner from "./DemoBanner";
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.removeItem("team-task-manager.theme");
  document.documentElement.classList.remove("dark");
});
it("lets visitors switch themes and restores the explicit choice", () => {
  const { unmount } = render(<DemoBanner />);
  const picker = screen.getByRole("combobox", { name: "Theme" });
  fireEvent.change(picker, { target: { value: "dark" } });
  expect(document.documentElement).toHaveClass("dark");
  unmount();
  render(<DemoBanner />);
  const restored = screen.getByRole("combobox", { name: "Theme" });
  expect(restored).toHaveValue("dark");
  fireEvent.change(restored, { target: { value: "light" } });
  expect(document.documentElement).not.toHaveClass("dark");
  fireEvent.change(restored, { target: { value: "system" } });
  expect(restored).toHaveValue("system");
});
it("reports temporary themes if saving is blocked", () => {
  render(<DemoBanner />);
  const picker = screen.getByRole("combobox", { name: "Theme" });
  const write = vi
    .spyOn(Storage.prototype, "setItem")
    .mockImplementation(() => {
      throw new Error("blocked");
    });
  fireEvent.change(picker, { target: { value: "dark" } });
  expect(screen.getByRole("status")).toHaveTextContent("until reload");
  expect(document.documentElement).toHaveClass("dark");
  write.mockRestore();
  fireEvent.change(picker, { target: { value: "system" } });
  expect(screen.queryByRole("status")).toBeNull();
});
