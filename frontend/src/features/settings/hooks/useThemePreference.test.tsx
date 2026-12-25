import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useThemePreference } from "./useThemePreference";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  document.documentElement.classList.remove("dark");
});

it("follows the OS live and keeps an explicit choice across both consumers", () => {
  const media = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal("matchMedia", () => media);
  function Settings() {
    const { setTheme } = useThemePreference();
    return (
      <>
        <button onClick={() => setTheme("light")}>Light</button>
        <button onClick={() => setTheme("system")}>System</button>
      </>
    );
  }
  function App() {
    useThemePreference();
    return <Settings />;
  }
  function systemChange(matches: boolean) {
    act(() => {
      media.matches = matches;
      media.dispatchEvent(new Event("change"));
    });
  }

  render(<App />);
  expect(document.documentElement).not.toHaveClass("dark");
  systemChange(true);
  expect(document.documentElement).toHaveClass("dark");
  fireEvent.click(screen.getByRole("button", { name: "Light" }));
  systemChange(false);
  systemChange(true);
  expect(document.documentElement).not.toHaveClass("dark");
  fireEvent.click(screen.getByRole("button", { name: "System" }));
  expect(document.documentElement).toHaveClass("dark");
});

it("uses the system theme when the browser blocks access to storage", () => {
  vi.stubGlobal("matchMedia", () =>
    Object.assign(new EventTarget(), { matches: true }),
  );
  const blocked = vi
    .spyOn(window, "localStorage", "get")
    .mockImplementation(() => {
      throw new DOMException("Blocked", "SecurityError");
    });
  try {
    const { result } = renderHook(useThemePreference);
    expect(result.current.theme).toBe("system");
    expect(document.documentElement).toHaveClass("dark");
  } finally {
    blocked.mockRestore();
  }
});

it("shares an unsaved choice across consumers until a theme storage event", () => {
  const key = "team-task-manager.theme";
  localStorage.setItem(key, "light");
  const first = renderHook(useThemePreference);
  const second = renderHook(useThemePreference);
  vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
    throw new DOMException("Full", "QuotaExceededError");
  });
  act(() => {
    first.result.current.setTheme("dark");
  });
  expect(second.result.current.theme).toBe("dark");
  expect(localStorage.getItem(key)).toBe("light");
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key: "other" }));
  });
  expect(first.result.current.theme).toBe("dark");
  act(() => {
    localStorage.removeItem(key);
    window.dispatchEvent(new StorageEvent("storage", { key }));
  });
  expect(second.result.current.theme).toBe("system");
});
