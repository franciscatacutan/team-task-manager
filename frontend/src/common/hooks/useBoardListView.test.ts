import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useBoardListView } from "./useBoardListView";

describe("Teams and Projects view controls", () => {
  it.each(["owner", "status"] as const)(
    "resets the list-only %s sort when returning to Board",
    (field) => {
      const { result } = renderHook(useBoardListView);
      act(() => result.current.handleViewChange("list"));
      act(() => result.current.handleSort(field));
      act(() => result.current.handleSort(field));
      expect(result.current.sort).toBe(`${field},asc`);
      act(() => result.current.setPage(2));
      act(() => result.current.handleViewChange("board"));
      expect(result.current).toMatchObject({
        view: "board",
        page: 0,
        size: 12,
        sort: "lastActivityAt,desc",
      });
    },
  );

  it("preserves a shared sort across views and resets page size", () => {
    const { result } = renderHook(useBoardListView);
    act(() => result.current.handleSort("name"));
    act(() => result.current.handleToggleSortOrder());
    act(() => result.current.handleViewChange("list"));
    expect(result.current).toMatchObject({ size: 10, sort: "name,asc" });
    act(() => result.current.handleSizeChange(40));
    act(() => result.current.handleViewChange("board"));
    expect(result.current).toMatchObject({ size: 12, sort: "name,asc" });
  });

  it("goes back to page one when reversing direction or changing fields", () => {
    const { result } = renderHook(useBoardListView);
    act(() => result.current.setPage(2));
    act(() => result.current.handleToggleSortOrder());
    expect(result.current).toMatchObject({
      page: 0,
      sort: "lastActivityAt,asc",
    });
    act(() => result.current.setPage(1));
    act(() => result.current.handleSort("createdAt"));
    expect(result.current).toMatchObject({ page: 0, sort: "createdAt,desc" });
  });
});
