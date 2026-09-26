import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { AnalyticsModal } from "../AnalyticsModal";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getStudentAnalytics: vi.fn().mockResolvedValue({
      attendancePercentage: 88.5,
      currentStreak: 7,
      totalAttended: 18,
      totalClasses: 20,
      weeklyTrend: [
        { week: "W1", present: 9, absent: 1 }
      ],
      monthlyDistribution: [
        { month: "Sep", percentage: 90.0 }
      ]
    }),
  },
}));

describe("AnalyticsModal", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it("fetches live analytics when studentId is passed and renders metrics", async () => {
    render(
      <AnalyticsModal 
        isOpen={true} 
        onClose={vi.fn()} 
        studentName="Aarav Sharma" 
        studentId={42} 
      />
    );

    await waitFor(() => {
      expect(api.getStudentAnalytics).toHaveBeenCalledWith(42);
      expect(screen.getAllByText(/88\.5%/).length).toBeGreaterThan(0);
      expect(screen.getByText("Days")).toBeDefined();
    });
  });

  it("renders prompt when studentId is not provided", () => {
    render(
      <AnalyticsModal 
        isOpen={true} 
        onClose={vi.fn()} 
        studentName="Aarav Sharma" 
      />
    );

    expect(screen.getByText("Student Not Selected")).toBeDefined();
  });
});
