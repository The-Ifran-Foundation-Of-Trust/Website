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
      expect(screen.getByText("88.5%")).toBeDefined();
      expect(screen.getByText("7 Days")).toBeDefined();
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
