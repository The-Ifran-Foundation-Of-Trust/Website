import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LibrarySidebar } from "../LibrarySidebar";
import { api } from "@/lib/api";

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  usePathname: () => "/dashboard/library",
  useRouter: () => ({ push: mockPush }),
}));

vi.mock("@/lib/api", () => ({
  api: {
    clearToken: vi.fn(),
  },
}));

vi.mock("@/components/ThemeToggle", () => ({
  ThemeToggle: () => <div data-testid="theme-toggle" />,
}));

describe("LibrarySidebar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls api.clearToken and navigates to '/' on logout", () => {
    render(<LibrarySidebar />);
    const logoutBtn = screen.getByRole("button", { name: /logout/i });
    fireEvent.click(logoutBtn);

    expect(api.clearToken).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith("/");
  });
});
