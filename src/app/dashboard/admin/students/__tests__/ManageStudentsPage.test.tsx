import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import ManageStudentsPage from "../page";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getStudents: vi.fn().mockResolvedValue([
      { id: 101, username: "student_real", name: "Real Student", class: "Class IX", email: "real@tift.edu" }
    ]),
    deleteStudent: vi.fn().mockResolvedValue({ success: true }),
  },
}));

// Mock the modals
vi.mock("@/components/dashboard/AddStudentModal", () => ({
  AddStudentModal: () => null,
}));
vi.mock("@/components/dashboard/EditStudentModal", () => ({
  EditStudentModal: () => null,
}));
vi.mock("@/components/dashboard/DeleteStudentModal", () => ({
  DeleteStudentModal: () => null,
}));
vi.mock("@/components/dashboard/AnalyticsModal", () => ({
  AnalyticsModal: () => null,
}));

describe("Admin ManageStudentsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches live students on mount and renders them", async () => {
    render(<ManageStudentsPage />);
    await waitFor(() => {
      expect(api.getStudents).toHaveBeenCalled();
      expect(screen.getAllByText("Real Student").length).toBeGreaterThan(0);
    });
  });
});
