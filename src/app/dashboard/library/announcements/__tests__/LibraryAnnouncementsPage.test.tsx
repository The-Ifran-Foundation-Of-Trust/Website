import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import LibraryAnnouncementsPage from "../page";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    getAnnouncements: vi.fn(),
  },
}));

describe("LibraryAnnouncementsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("fetches library notices on mount and renders them", async () => {
    (api.getAnnouncements as any).mockResolvedValue([
      {
        id: 1,
        title: "Extended Night Hours",
        content: "Library open until 10 PM this weekend.",
        targetAudience: "LIBRARY",
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        title: "Quiet Zone Reminder",
        content: "Please maintain absolute silence on Floor 2.",
        targetAudience: "LIBRARY",
        createdAt: new Date().toISOString(),
      },
    ]);

    render(<LibraryAnnouncementsPage />);

    await waitFor(() => {
      expect(api.getAnnouncements).toHaveBeenCalledWith("LIBRARY");
      expect(screen.getByText("Extended Night Hours")).toBeDefined();
      expect(screen.getByText("Quiet Zone Reminder")).toBeDefined();
    });
  });

  it("filters notices dynamically by search term", async () => {
    (api.getAnnouncements as any).mockResolvedValue([
      {
        id: 1,
        title: "Extended Night Hours",
        content: "Library open until 10 PM this weekend.",
        targetAudience: "LIBRARY",
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        title: "Quiet Zone Reminder",
        content: "Please maintain absolute silence on Floor 2.",
        targetAudience: "LIBRARY",
        createdAt: new Date().toISOString(),
      },
    ]);

    render(<LibraryAnnouncementsPage />);

    await waitFor(() => {
      expect(screen.getByText("Extended Night Hours")).toBeDefined();
    });

    const searchInput = screen.getByPlaceholderText("Search announcements...");
    fireEvent.change(searchInput, { target: { value: "Quiet" } });

    expect(screen.getByText("Quiet Zone Reminder")).toBeDefined();
    expect(screen.queryByText("Extended Night Hours")).toBeNull();
  });
});
