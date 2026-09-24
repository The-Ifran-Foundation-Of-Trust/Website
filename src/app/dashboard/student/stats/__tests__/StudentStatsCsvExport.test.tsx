import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import StudentStatsPage from "../page";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getStudentAttendanceCalendar: vi.fn(),
    getStudentInfo: vi.fn(),
  },
}));

describe("StudentStatsPage Attendance Statement & CSV Export", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (api.getStudentInfo as any).mockResolvedValue({
      name: "Aarav Sharma",
      class: "Class IX",
      attendancePercentage: 92,
    });
    (api.getStudentAttendanceCalendar as any).mockResolvedValue([
      { day: 1, status: "present" },
      { day: 2, status: "absent" },
      { day: 3, status: "present" },
      { day: 4, status: "holiday" },
    ]);
  });

  it("renders calendar statement with student information", async () => {
    render(<StudentStatsPage />);

    await waitFor(() => {
      expect(screen.getByText("Attendance Calendar")).toBeDefined();
      expect(screen.getByText("Aarav Sharma")).toBeDefined();
      expect(screen.getByText("Class IX")).toBeDefined();
      expect(screen.getByText("92%")).toBeDefined();
    });
  });

  it("triggers CSV statement export on click with standardized filename", async () => {
    // Mock URL.createObjectURL and appendChild/click
    let capturedFilename = "";
    const createObjectURLMock = vi.fn(() => "blob:http://localhost/dummy");
    const revokeObjectURLMock = vi.fn();
    window.URL.createObjectURL = createObjectURLMock;
    window.URL.revokeObjectURL = revokeObjectURLMock;

    const originalAppendChild = document.body.appendChild.bind(document.body);
    vi.spyOn(document.body, "appendChild").mockImplementation((node: Node) => {
      if (node instanceof HTMLAnchorElement) {
        capturedFilename = node.download;
      }
      return originalAppendChild(node);
    });

    render(<StudentStatsPage />);

    await waitFor(() => {
      expect(screen.getByText("Download CSV")).toBeDefined();
    });

    const downloadBtn = screen.getByText("Download CSV");
    fireEvent.click(downloadBtn);

    expect(createObjectURLMock).toHaveBeenCalledTimes(1);
    expect(capturedFilename).toMatch(/^attendance_Aarav_Sharma_month_[A-Za-z]+\.csv$/);
    await waitFor(() => {
      expect(screen.getByText("Downloaded!")).toBeDefined();
    });
  });

  it("renders a dense calendar grid with full month days instead of sparse records", async () => {
    render(<StudentStatsPage />);

    await waitFor(() => {
      expect(screen.getByText("1")).toBeDefined();
      expect(screen.getByText("2")).toBeDefined();
      expect(screen.getByText("4")).toBeDefined();
      // Even though Day 20 was not in sparse API records, dense generation creates it
      expect(screen.getByText("20")).toBeDefined();
    });
  });
});
