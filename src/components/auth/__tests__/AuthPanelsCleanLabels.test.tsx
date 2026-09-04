import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { TeacherPanel } from "../TeacherPanel";
import { StudentPanel } from "../StudentPanel";
import { LibraryStudentPanel } from "../LibraryStudentPanel";

vi.mock("@/lib/api", () => ({
  api: {
    login: vi.fn(),
  },
}));

describe("Auth Panels Clean Labels (TASK-09)", () => {
  it("TeacherPanel should not contain bypass labels", () => {
    render(
      <TeacherPanel 
        onBack={vi.fn()} 
        onLoginSuccess={vi.fn()} 
        onRegister={vi.fn()} 
      />
    );
    expect(screen.queryByText(/type gg to bypass/i)).toBeNull();
    expect(screen.getByText("Email Address")).toBeDefined();
  });

  it("StudentPanel should not contain bypass labels", () => {
    render(
      <StudentPanel 
        onBack={vi.fn()} 
        onLoginSuccess={vi.fn()} 
        onRegister={vi.fn()} 
      />
    );
    expect(screen.queryByText(/type gg to bypass/i)).toBeNull();
    expect(screen.getByText("Username or Email")).toBeDefined();
  });

  it("LibraryStudentPanel should not contain bypass labels", () => {
    render(
      <LibraryStudentPanel 
        onBack={vi.fn()} 
        onLoginSuccess={vi.fn()} 
        onRegister={vi.fn()} 
      />
    );
    expect(screen.queryByText(/type gg to bypass/i)).toBeNull();
    expect(screen.getByText("Library ID")).toBeDefined();
  });
});
