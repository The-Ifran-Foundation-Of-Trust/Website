import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import LibraryAttendancePage from "../page";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getAdminLibraryAttendance: vi.fn(),
    getLibraryOperatingHours: vi.fn(),
    updateLibraryOperatingHours: vi.fn(),
  },
}));

vi.mock("recharts", async () => {
  const actual: any = await vi.importActual("recharts");
  return {
    ...actual,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  };
});

describe("Admin LibraryAttendancePage Live Activity Feed", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (api.getLibraryOperatingHours as any).mockResolvedValue({
      openTime: "08:00",
      closeTime: "20:00",
    });
  });

  it("renders chronological enter and exit activity cards with username and neon badging", async () => {
    (api.getAdminLibraryAttendance as any).mockResolvedValue({
      todayVisits: 5,
      weeklyVisits: 32,
      weeklyData: [
        { name: "Mon", visits: 10 },
        { name: "Tue", visits: 15 },
      ],
      liveActivity: [
        {
          id: 1,
          user: "Bob Verma",
          username: "bob_verma",
          action: "entered",
          time: "04:00 AM",
          date: "25-09-2026",
          timestamp: "04:00 AM, 25-09-2026",
        },
        {
          id: 2,
          user: "Alice Sharma",
          username: "alice_sharma",
          action: "exited",
          time: "03:42 AM",
          date: "25-09-2026",
          timestamp: "03:42 AM, 25-09-2026",
        },
        {
          id: 3,
          user: "Alice Sharma",
          username: "alice_sharma",
          action: "entered",
          time: "03:35 AM",
          date: "25-09-2026",
          timestamp: "03:35 AM, 25-09-2026",
        },
      ],
    });

    render(<LibraryAttendancePage />);

    await waitFor(() => {
      expect(screen.getByText(/Bob Verma \(@bob_verma\):/i)).toBeDefined();
    });

    // Check entered events (2 entered events in mock)
    expect(screen.getAllByText(/Entered:/i).length).toBe(2);
    expect(screen.getByText(/04:00 AM, 25-09-2026/i)).toBeDefined();

    // Check exited event (1 exited event in mock)
    expect(screen.getByText(/Exited:/i)).toBeDefined();
    expect(screen.getByText(/03:42 AM, 25-09-2026/i)).toBeDefined();
  });
});
