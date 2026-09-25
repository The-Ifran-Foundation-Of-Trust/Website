import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import ManageLibraryStudentsPage from "../page";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getLibraryStudents: vi.fn(),
    deleteStudent: vi.fn(),
    getLibraryMemberAnalytics: vi.fn(),
  },
}));

vi.mock("recharts", async () => {
  const actual: any = await vi.importActual("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  };
});

describe("Admin ManageLibraryStudentsPage Analytics Modal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (api.getLibraryStudents as any).mockResolvedValue([
      {
        id: 10,
        name: "Aman Gupta",
        username: "aman_lib",
        email: "aman@tift.edu",
        rollNo: "LIB-05",
        className: "Library",
      },
    ]);
    (api.getLibraryMemberAnalytics as any).mockResolvedValue({
      studentId: 10,
      name: "Aman Gupta",
      username: "aman_lib",
      rollNo: "LIB-05",
      rank: 1,
      currentStreak: 4,
      longestStreak: 7,
      totalDaysAttended: 12,
      totalHoursStudied: 24.5,
      averageSessionDuration: "1h 30m",
      weeklyHours: [{ name: "Mon", hours: 2.5 }],
      recentVisits: [
        {
          id: 101,
          date: "2026-09-25",
          entryTime: "03:35 AM",
          exitTime: "04:45 AM",
          durationMinutes: 70,
          hoursStudied: 1.16,
          attended: true,
        },
      ],
    });
  });

  it("opens LibraryMemberAnalyticsModal and fetches member analytics on clicking View Analytics", async () => {
    render(<ManageLibraryStudentsPage />);

    await waitFor(() => {
      expect(screen.getAllByText("Aman Gupta").length).toBeGreaterThan(0);
    });

    const analyticsBtns = screen.getAllByTitle("Analytics");
    expect(analyticsBtns.length).toBeGreaterThan(0);
    fireEvent.click(analyticsBtns[0]);

    await waitFor(() => {
      expect(api.getLibraryMemberAnalytics).toHaveBeenCalledWith(10);
    });

    await waitFor(() => {
      expect(screen.getByText("Rank #1")).toBeDefined();
      expect(screen.getByText("Days Visited")).toBeDefined();
      expect(screen.getByText("Best Streak")).toBeDefined();
    });
  });
});
