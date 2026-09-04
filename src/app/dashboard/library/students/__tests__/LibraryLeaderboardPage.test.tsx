import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import LibraryStudentsPage from "../page";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getLibraryLeaderboard: vi.fn(),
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

describe("LibraryStudentsPage Leaderboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches and renders leaderboard entries with roll numbers, streak, and hours", async () => {
    (api.getLibraryLeaderboard as any).mockResolvedValue([
      {
        rank: 1,
        id: 1,
        name: "Aisha Sharma",
        username: "aisha_lib",
        rollNo: "LIB-01",
        streak: "7 Days",
        hours: 15.5,
      },
      {
        rank: 2,
        id: 2,
        name: "Dev Patel",
        username: "dev_lib",
        rollNo: "LIB-02",
        streak: "4 Days",
        hours: 18.0,
      },
    ]);

    render(<LibraryStudentsPage />);

    await waitFor(() => {
      expect(screen.getByText("Aisha Sharma")).toBeDefined();
      expect(screen.getByText("LIB-01")).toBeDefined();
      expect(screen.getByText("7 Days")).toBeDefined();
      expect(screen.getByText("Dev Patel")).toBeDefined();
      expect(screen.getByText("LIB-02")).toBeDefined();
      expect(screen.getByText("4 Days")).toBeDefined();
    });
  });

  it("opens the analytics modal when clicking the Analytics button", async () => {
    (api.getLibraryLeaderboard as any).mockResolvedValue([
      {
        rank: 1,
        id: 1,
        name: "Aisha Sharma",
        username: "aisha_lib",
        rollNo: "LIB-01",
        streak: "7 Days",
        hours: 15.5,
      },
    ]);
    (api.getLibraryMemberAnalytics as any).mockResolvedValue({
      studentId: 1,
      name: "Aisha Sharma",
      username: "aisha_lib",
      rollNo: "LIB-01",
      rank: 1,
      currentStreak: 7,
      longestStreak: 7,
      totalDaysAttended: 10,
      totalHoursStudied: 15.5,
      averageSessionDuration: "1h 10m",
      weeklyHours: [],
      recentVisits: [],
    });

    render(<LibraryStudentsPage />);

    await waitFor(() => {
      expect(screen.getByText("Analytics")).toBeDefined();
    });

    const analyticsBtn = screen.getByText("Analytics");
    fireEvent.click(analyticsBtn);

    await waitFor(() => {
      expect(api.getLibraryMemberAnalytics).toHaveBeenCalledWith(1);
    });
  });
});
