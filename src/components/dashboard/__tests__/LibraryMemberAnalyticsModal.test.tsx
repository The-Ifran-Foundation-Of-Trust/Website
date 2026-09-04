import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { LibraryMemberAnalyticsModal } from "../LibraryMemberAnalyticsModal";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getLibraryMemberAnalytics: vi.fn(),
  },
}));

// Mock Recharts ResponsiveContainer to avoid SVG measurement issues in jsdom
vi.mock("recharts", async () => {
  const actual: any = await vi.importActual("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  };
});

describe("LibraryMemberAnalyticsModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders member analytics metrics and recent visits log when open", async () => {
    (api.getLibraryMemberAnalytics as any).mockResolvedValue({
      studentId: 10,
      name: "Rohan Kumar",
      username: "rohan_lib",
      rollNo: "LIB-01",
      rank: 1,
      currentStreak: 6,
      longestStreak: 12,
      totalDaysAttended: 18,
      totalHoursStudied: 32.5,
      averageSessionDuration: "1h 15m",
      weeklyHours: [
        { name: "Mon", hours: 2.0 },
        { name: "Tue", hours: 1.5 },
      ],
      recentVisits: [
        {
          id: 101,
          date: "2026-09-03",
          entryTime: "09:00",
          exitTime: "10:30",
          durationMinutes: 90,
          hoursStudied: 1.5,
          attended: true,
        },
      ],
    });

    const onClose = vi.fn();
    render(
      <LibraryMemberAnalyticsModal
        isOpen={true}
        onClose={onClose}
        studentId={10}
        studentName="Rohan Kumar"
      />
    );

    await waitFor(() => {
      expect(screen.getByText("Rohan Kumar")).toBeDefined();
      expect(screen.getByText("LIB-01")).toBeDefined();
      expect(screen.getByText("Rank #1")).toBeDefined();
      expect(screen.getByText(/32.5/)).toBeDefined();
      expect(screen.getByText("1h 15m")).toBeDefined();
      expect(screen.getByText("Attendance Counted (≥30m)")).toBeDefined();
    });

    const closeBtn = screen.getByText("Close");
    fireEvent.click(closeBtn);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
