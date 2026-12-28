import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  activityFormatter,
  getActivityTypeLabel,
  getActivityVerb,
} from "./activityFormatter";

describe("archive history compatibility", () => {
  it.each([
    'Deleted team "Team"',
    'Deleted project "Project"',
    'Deleted task "Task"',
    'Archived team "Team"',
    'Archived project "Project"',
    'Archived task "Task"',
  ])("displays archive language for %s", (message) => {
    render(<div>{activityFormatter(message)}</div>);
    expect(screen.getByText(/Archived/)).toBeInTheDocument();
    expect(getActivityTypeLabel(message)).toBe("Archived");
    expect(getActivityVerb(message)).toBe("archived");
  });
});

describe("task status history compatibility", () => {
  it("uses board labels for structured status changes", () => {
    render(
      <div>
        {activityFormatter({
          type: "TASK_STATUS_CHANGED",
          message: "",
          details: { from: "TODO", to: "IN_PROGRESS" },
        })}
      </div>,
    );
    expect(screen.getByText("To Do")).toBeInTheDocument();
    expect(screen.getByText("In Progress")).toBeInTheDocument();
  });
  it("keeps unknown legacy statuses readable", () => {
    render(
      <div>
        {activityFormatter("Status changed from WAITING_FOR_INPUT to TODO")}
      </div>,
    );
    expect(screen.getByText("Waiting For Input")).toBeInTheDocument();
    expect(screen.getByText("To Do")).toBeInTheDocument();
  });
});
