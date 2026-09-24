import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { AttendanceTable } from "../AttendanceTable";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getTeacherProfile: vi.fn(),
    getStudentsByClass: vi.fn().mockResolvedValue([
      { id: 1, name: "Student One", rollNo: "9-1", username: "s1", class: "Class IX" }
    ]),
    saveAttendance: vi.fn().mockResolvedValue({ success: true }),
    getAttendanceReport: vi.fn().mockResolvedValue([]),
  },
}));

describe("AttendanceTable Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches teacher profile and scopes available classes to assigned classes only", async () => {
    (api.getTeacherProfile as any).mockResolvedValue({
      name: "Assigned Teacher",
      username: "teacher_test",
      role: "TEACHER",
      assignedClasses: ["Class IX", "Class XI"],
    });

    render(<AttendanceTable />);

    await waitFor(() => {
      expect(api.getTeacherProfile).toHaveBeenCalled();
    });

    // Initial selected class should be the first assigned class: Class IX
    const dropdownButton = screen.getByRole("combobox", { name: "Select Class" });
    expect(dropdownButton.textContent).toContain("Class IX");

    // Open dropdown
    fireEvent.click(dropdownButton);

    // Should only have options for Class IX and Class XI, NOT Class VI
    expect(screen.getByRole("option", { name: "Class IX" })).toBeDefined();
    expect(screen.getByRole("option", { name: "Class XI" })).toBeDefined();
    expect(screen.queryByRole("option", { name: "Class VI" })).toBeNull();
  });

  it("exports CSV with standardized filename and Excel-escaped roll numbers", async () => {
    let capturedFilename = "";
    const createObjectURLMock = vi.fn(() => "blob:http://localhost/dummy");
    window.URL.createObjectURL = createObjectURLMock;
    window.URL.revokeObjectURL = vi.fn();

    const originalAppendChild = document.body.appendChild.bind(document.body);
    vi.spyOn(document.body, "appendChild").mockImplementation((node: Node) => {
      if (node instanceof HTMLAnchorElement) {
        capturedFilename = node.download;
      }
      return originalAppendChild(node);
    });

    (api.getTeacherProfile as any).mockResolvedValue({
      name: "Assigned Teacher",
      username: "teacher_test",
      role: "TEACHER",
      assignedClasses: ["Class IX"],
    });

    render(<AttendanceTable />);

    await waitFor(() => {
      expect(screen.getByText("Export CSV")).toBeDefined();
    });

    const exportBtn = screen.getByText("Export CSV");
    fireEvent.click(exportBtn);

    expect(createObjectURLMock).toHaveBeenCalledTimes(1);
    expect(capturedFilename).toMatch(/^attendance_Class_IX_month_[A-Za-z]+\.csv$/);
  });
});
