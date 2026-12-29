import { useState } from "react";
import { BASE_SORT_OPTIONS } from "@/common/constants/sort.constants";
import type { SortField, SortOrder } from "@/common/types/sort.types";

const pageSizes = { board: [12, 24, 36], list: [10, 20, 40] };
const defaultField: SortField = "lastActivityAt";

export function useBoardListView() {
  const [view, setView] = useState<keyof typeof pageSizes>("board");
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(pageSizes.board[0]);
  const [sortField, setSortField] = useState<SortField>(defaultField);
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");

  function handleSizeChange(value: number) {
    setSize(value);
    setPage(0);
  }

  function handleViewChange(value: string) {
    if (value !== "board" && value !== "list") return;
    setView(value);
    handleSizeChange(pageSizes[value][0]);
    if (
      value === "board" &&
      !BASE_SORT_OPTIONS.some((option) => option.value === sortField)
    ) {
      setSortField(defaultField);
      setSortOrder("desc");
    }
  }

  function handleSort(field: SortField) {
    setSortOrder(field === sortField && sortOrder === "desc" ? "asc" : "desc");
    setSortField(field);
    setPage(0);
  }

  return {
    view,
    page,
    size,
    setPage,
    sizeOptions: pageSizes[view],
    sortField,
    sortOrder,
    sort: `${sortField},${sortOrder}`,
    handleViewChange,
    handleSizeChange,
    handleSort,
    handleToggleSortOrder: () => handleSort(sortField),
  };
}
