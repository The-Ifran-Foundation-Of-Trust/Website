import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import LibraryDashboardPage from "../page";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getCurrentLibrarySession: vi.fn(),
    enterLibrarySession: vi.fn(),
    exitLibrarySession: vi.fn(),
    getLibraryStats: vi.fn(),
    getAnnouncements: vi.fn(),
    getLibraryOperatingHours: vi.fn(),
  },
}));

// Mock Recharts ResponsiveContainer to avoid SVG sizing errors in jsdom
vi.mock("recharts", async () => {
  const actual: any = await vi.importActual("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  };
});

describe("LibraryDashboardPage Session Lifecycle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (api.getLibraryStats as any).mockResolvedValue({
      streak: 5,
      rank: 2,
      weeklyStats: [
        { name: "Mon", hours: 1.5 },
        { name: "Tue", hours: 2.0 },
      ],
    });
    (api.getAnnouncements as any).mockResolvedValue([
      { id: 1, title: "Exam Prep Hours", content: "Open late this week", createdAt: new Date().toISOString() },
    ]);
    (api.getLibraryOperatingHours as any).mockResolvedValue({
      openTime: "08:00",
      closeTime: "20:00",
    });
  });

  it("renders enter library button when no session is active and enters session upon click", async () => {
    (api.getCurrentLibrarySession as any).mockResolvedValue({ active: false });
    (api.enterLibrarySession as any).mockResolvedValue({
      success: true,
      active: true,
      visitId: 101,
      entryTime: new Date().toISOString(),
    });

    render(<LibraryDashboardPage />);

    await waitFor(() => {
      expect(screen.getByText("Enter Library & Start Session")).toBeDefined();
    });

    const enterBtn = screen.getByText("Enter Library & Start Session");
    fireEvent.click(enterBtn);

    await waitFor(() => {
      expect(api.enterLibrarySession).toHaveBeenCalledTimes(1);
    });
  });

  it("renders exit button with elapsed timer when active session is running and exits cleanly", async () => {
    (api.getCurrentLibrarySession as any).mockResolvedValue({
      active: true,
      visitId: 101,
      entryTime: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
      elapsedSeconds: 35 * 60,
    });
    (api.exitLibrarySession as any).mockResolvedValue({
      success: true,
      active: false,
      durationMinutes: 35,
      hoursStudied: 0.6,
      attended: true,
    });

    render(<LibraryDashboardPage />);

    await waitFor(() => {
      expect(screen.getByText("Exit Library & Complete Session")).toBeDefined();
      expect(screen.getByText(/Currently Studying/i)).toBeDefined();
    });

    const exitBtn = screen.getByText("Exit Library & Complete Session");
    fireEvent.click(exitBtn);

    await waitFor(() => {
      expect(api.exitLibrarySession).toHaveBeenCalledTimes(1);
    });
  });
});
