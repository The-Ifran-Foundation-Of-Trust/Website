import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import StudentProfilePage from "../page";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getStudentInfo: vi.fn(),
    updateProfile: vi.fn().mockResolvedValue({ success: true, message: "Profile updated successfully." }),
    changePassword: vi.fn(),
  },
}));

// Mock ChangePasswordPanel
vi.mock("@/components/dashboard/ChangePasswordPanel", () => ({
  ChangePasswordPanel: () => <div data-testid="change-password-panel" />,
}));

describe("StudentProfilePage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (api.getStudentInfo as any).mockResolvedValue({
      name: "Original Name",
      username: "student_orig",
      email: "orig@tift.edu",
      phone: "+1 555-0100",
      class: "Class IX",
      rollNo: "9-1",
    });
  });

  it("fetches profile on mount and saves updated profile through api.updateProfile", async () => {
    render(<StudentProfilePage />);

    await waitFor(() => {
      expect(api.getStudentInfo).toHaveBeenCalled();
      expect(screen.getAllByText("Original Name").length).toBeGreaterThan(0);
    });

    // Enter edit mode
    const editButton = screen.getByRole("button", { name: /Edit Profile/i });
    fireEvent.click(editButton);

    // Save button should now be visible
    const saveButton = screen.getByRole("button", { name: /Save/i });
    expect(saveButton).toBeDefined();

    // Trigger save
    fireEvent.click(saveButton);

    await waitFor(() => {
      expect(api.updateProfile).toHaveBeenCalledWith({
        name: "Original Name",
        email: "orig@tift.edu",
      });
      expect(screen.getByText("Profile updated successfully!")).toBeDefined();
    });
  });
});
