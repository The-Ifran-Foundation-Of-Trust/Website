import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { TeacherAnnouncementsModal } from "../TeacherAnnouncementsModal";
import { Announcement } from "@/lib/api";

const mockAnnouncements: Announcement[] = [
  {
    id: 1,
    title: "Mid-Term Examination Schedule",
    content: "Please submit question papers by Friday 5 PM.",
    targetAudience: "TEACHER",
    createdAt: "2026-09-24T10:00:00Z",
  },
  {
    id: 2,
    title: "Campus Maintenance Notice",
    content: "Main building electrical work scheduled for Sunday.",
    targetAudience: "ALL",
    createdAt: "2026-09-23T14:30:00Z",
  },
];

describe("TeacherAnnouncementsModal Component", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(
      <TeacherAnnouncementsModal
        isOpen={false}
        onClose={vi.fn()}
        announcements={mockAnnouncements}
      />
    );
    expect(container.firstChild).toBeNull();
    expect(screen.queryByText("Faculty Announcements & Bulletins")).toBeNull();
  });

  it("renders announcements dialog with titles, badges, and contents when isOpen is true", () => {
    render(
      <TeacherAnnouncementsModal
        isOpen={true}
        onClose={vi.fn()}
        announcements={mockAnnouncements}
      />
    );

    expect(screen.getByText("Faculty Announcements & Bulletins")).toBeDefined();
    expect(screen.getByText("Mid-Term Examination Schedule")).toBeDefined();
    expect(screen.getByText("Please submit question papers by Friday 5 PM.")).toBeDefined();
    expect(screen.getByText("Campus Maintenance Notice")).toBeDefined();
    expect(screen.getByText("Main building electrical work scheduled for Sunday.")).toBeDefined();

    // Check audience tags
    expect(screen.getByText("TEACHER")).toBeDefined();
    expect(screen.getByText("ALL")).toBeDefined();
    expect(screen.getByText("2 active broadcasts")).toBeDefined();
  });

  it("filters announcements based on search input", () => {
    render(
      <TeacherAnnouncementsModal
        isOpen={true}
        onClose={vi.fn()}
        announcements={mockAnnouncements}
      />
    );

    const searchInput = screen.getByPlaceholderText("Search announcements by title or content...");
    fireEvent.change(searchInput, { target: { value: "question papers" } });

    // Should display matching item
    expect(screen.getByText("Mid-Term Examination Schedule")).toBeDefined();
    // Should filter out non-matching item
    expect(screen.queryByText("Campus Maintenance Notice")).toBeNull();
  });

  it("displays empty state when no announcements match query", () => {
    render(
      <TeacherAnnouncementsModal
        isOpen={true}
        onClose={vi.fn()}
        announcements={mockAnnouncements}
      />
    );

    const searchInput = screen.getByPlaceholderText("Search announcements by title or content...");
    fireEvent.change(searchInput, { target: { value: "NonExistentTopic" } });

    expect(screen.getByText("No Announcements Found")).toBeDefined();
    expect(screen.getByText("No announcements matched your search criteria.")).toBeDefined();
  });

  it("calls onClose when close button is clicked", () => {
    const onCloseMock = vi.fn();
    render(
      <TeacherAnnouncementsModal
        isOpen={true}
        onClose={onCloseMock}
        announcements={mockAnnouncements}
      />
    );

    const closeBtn = screen.getByRole("button", { name: "Close dialog" });
    fireEvent.click(closeBtn);

    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when Escape key is pressed", () => {
    const onCloseMock = vi.fn();
    render(
      <TeacherAnnouncementsModal
        isOpen={true}
        onClose={onCloseMock}
        announcements={mockAnnouncements}
      />
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });
});
