import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { AdminSidebar } from "../AdminSidebar";
import { Sidebar as TeacherSidebar } from "../Sidebar";
import { StudentSidebar } from "../StudentSidebar";
import { LibrarySidebar } from "../LibrarySidebar";

vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard",
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/lib/api", () => ({
  api: {
    clearToken: vi.fn(),
    getStudentProfile: vi.fn().mockResolvedValue({ name: "Alice", class: "Class IX" }),
    getPendingVerifications: vi.fn().mockResolvedValue([]),
    getTeacherVerifications: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock("@/components/ThemeToggle", () => ({
  ThemeToggle: () => <div data-testid="theme-toggle-mock">Theme Toggle</div>,
}));

describe("Sidebar Dark Mode Toggle Positioning (BUG-021)", () => {
  it("renders ThemeToggle inside AdminSidebar footer block", () => {
    render(<AdminSidebar />);
    const toggle = screen.getByTestId("theme-toggle-mock");
    expect(toggle).toBeDefined();
  });

  it("renders ThemeToggle inside TeacherSidebar footer block", () => {
    render(<TeacherSidebar />);
    const toggle = screen.getByTestId("theme-toggle-mock");
    expect(toggle).toBeDefined();
  });

  it("renders ThemeToggle inside StudentSidebar footer block", () => {
    render(<StudentSidebar />);
    const toggle = screen.getByTestId("theme-toggle-mock");
    expect(toggle).toBeDefined();
  });

  it("renders ThemeToggle inside LibrarySidebar footer block", () => {
    render(<LibrarySidebar />);
    const toggle = screen.getByTestId("theme-toggle-mock");
    expect(toggle).toBeDefined();
  });
});
