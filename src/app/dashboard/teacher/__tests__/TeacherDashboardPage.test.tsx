import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import TeacherDashboard from "../page";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getTeacherProfile: vi.fn(),
    getStudents: vi.fn(),
    getTeacherDashboardStats: vi.fn(),
    getTeacherDashboardGraph: vi.fn(),
    getAnnouncements: vi.fn(),
  },
}));

// Mock recharts responsive container
vi.mock("recharts", async () => {
  const original = await vi.importActual<any>("recharts");
  return {
    ...original,
    ResponsiveContainer: ({ children }: any) => <div data-testid="recharts-container">{children}</div>,
  };
});

// Mock IntersectionObserver for framer-motion in jsdom
class MockIntersectionObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
Object.defineProperty(window, "IntersectionObserver", {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});
Object.defineProperty(global, "IntersectionObserver", {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver,
});

describe("TeacherDashboard Page Announcements Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (api.getTeacherProfile as any).mockResolvedValue({
      name: "Prof. Vikram",
      role: "TEACHER",
      assignedClasses: ["Class IX", "Class XI"],
    });
    (api.getStudents as any).mockResolvedValue([{ id: 1 }, { id: 2 }]);
    (api.getTeacherDashboardStats as any).mockResolvedValue({
      totalStudents: 1,
      totalPresent: 28,
      totalAbsent: 2,
      overallAttendancePercentage: 93.3,
    });
    (api.getTeacherDashboardGraph as any).mockResolvedValue([]);
    (api.getAnnouncements as any).mockResolvedValue([
      {
        id: 101,
        title: "Staff Meeting Notice",
        content: "General faculty meeting on Monday 10 AM.",
        targetAudience: "TEACHER",
        createdAt: "2026-09-24T08:00:00Z",
      },
    ]);
  });

  it("renders teacher scoped total students metric", async () => {
    render(<TeacherDashboard />);

    await waitFor(() => {
      expect(screen.getByText("Total Students")).toBeDefined();
      expect(screen.getByRole("heading", { name: "1" })).toBeDefined();
    });
  });

  it("fetches announcements for role TEACHER and renders header button with badge", async () => {
    render(<TeacherDashboard />);

    await waitFor(() => {
      expect(api.getAnnouncements).toHaveBeenCalledWith("TEACHER");
    });

    await waitFor(() => {
      expect(screen.getByText("Announcements")).toBeDefined();
    });

    // Click Announcements button to open modal
    const announcementsBtn = screen.getByText("Announcements").closest("button");
    expect(announcementsBtn).not.toBeNull();
    fireEvent.click(announcementsBtn!);

    // Modal should be visible
    await waitFor(() => {
      expect(screen.getByText("Faculty Announcements & Bulletins")).toBeDefined();
      expect(screen.getByText("Staff Meeting Notice")).toBeDefined();
      expect(screen.getByText("General faculty meeting on Monday 10 AM.")).toBeDefined();
    });
  });
});
