import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import AnnouncementsPage from "../page";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getAnnouncements: vi.fn(),
    createAnnouncement: vi.fn(),
    deleteAnnouncement: vi.fn(),
  },
}));

describe("Admin AnnouncementsPage Global Visibility & Badging", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (api.getAnnouncements as any).mockResolvedValue([
      {
        id: 1,
        title: "All Campus Notice",
        content: "Campus closes at 5 PM.",
        targetAudience: "ALL",
        createdAt: "2026-09-25T08:00:00Z",
      },
      {
        id: 2,
        title: "Teacher Evaluation",
        content: "Submit grade reports by Friday.",
        targetAudience: "TEACHER",
        createdAt: "2026-09-25T09:00:00Z",
      },
      {
        id: 3,
        title: "Library Weekend Hours",
        content: "Open until 10 PM this weekend.",
        targetAudience: "LIBRARY_STUDENT",
        createdAt: "2026-09-25T10:00:00Z",
      },
    ]);
  });

  it("fetches announcements with role ADMIN and renders all targeted broadcasts with badges", async () => {
    render(<AnnouncementsPage />);

    await waitFor(() => {
      expect(api.getAnnouncements).toHaveBeenCalledWith("ADMIN");
    });

    await waitFor(() => {
      expect(screen.getByText("All Campus Notice")).toBeDefined();
      expect(screen.getByText("Teacher Evaluation")).toBeDefined();
      expect(screen.getByText("Library Weekend Hours")).toBeDefined();
      expect(screen.getByText("Global")).toBeDefined();
      expect(screen.getByText("Teachers")).toBeDefined();
      expect(screen.getByText("Library Members")).toBeDefined();
    });
  });
});
