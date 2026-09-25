import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import StudentStatsPage from "../page";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getStudentAttendanceCalendar: vi.fn(),
    getStudentInfo: vi.fn(),
    downloadStudentAttendanceCsv: vi.fn().mockResolvedValue(undefined),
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

  it("triggers CSV statement export on click and delegates to api.downloadStudentAttendanceCsv", async () => {
    render(<StudentStatsPage />);

    await waitFor(() => {
      expect(screen.getByText("Download CSV")).toBeDefined();
    });

    // Check "Current Week" option is in the select dropdown
    expect(screen.getByText("Current Week")).toBeDefined();

    const downloadBtn = screen.getByText("Download CSV");
    fireEvent.click(downloadBtn);

    await waitFor(() => {
      expect(api.downloadStudentAttendanceCsv).toHaveBeenCalledWith("month");
      expect(screen.getByText("Downloaded!")).toBeDefined();
    });
  });

  it("downloads student CSV for Current Week when timeframe is changed", async () => {
    render(<StudentStatsPage />);

    await waitFor(() => {
      expect(screen.getByText("Download CSV")).toBeDefined();
    });

    const select = screen.getByDisplayValue("Current Month");
    fireEvent.change(select, { target: { value: "week" } });

    const downloadBtn = screen.getByText("Download CSV");
    fireEvent.click(downloadBtn);

    await waitFor(() => {
      expect(api.downloadStudentAttendanceCsv).toHaveBeenCalledWith("week");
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

  it("renders calendar with navigation chevrons, weekday pills, and scenario styling", async () => {
    render(<StudentStatsPage />);

    await waitFor(() => {
      expect(screen.getByTitle("Previous Month")).toBeDefined();
      expect(screen.getByTitle("Next Month")).toBeDefined();
      // Weekday pill headers
      expect(screen.getAllByText("M").length).toBeGreaterThan(0);
      expect(screen.getAllByText("F").length).toBeGreaterThan(0);
      // Status badges
      expect(screen.getAllByText("Present").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Absent").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Holiday").length).toBeGreaterThan(0);
    });
  });
});
