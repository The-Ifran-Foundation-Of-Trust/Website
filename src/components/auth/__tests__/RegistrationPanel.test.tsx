import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { RegistrationPanel } from "../RegistrationPanel";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    requestOtp: vi.fn().mockResolvedValue({ success: true }),
    verifyOtp: vi.fn().mockResolvedValue({ success: true }),
    submitTeacherRegistration: vi.fn().mockResolvedValue({ success: true }),
    submitLibraryStudentRegistration: vi.fn().mockResolvedValue({ success: true }),
    submitRegistrationApplication: vi.fn().mockResolvedValue({ success: true }),
  },
}));

// Mock OTPModal to immediately invoke onVerify when requested
vi.mock("../OTPModal", () => ({
  OTPModal: ({ isOpen, onVerify }: any) => {
    if (!isOpen) return null;
    return (
      <div data-testid="otp-modal">
        <button onClick={() => onVerify("123456")}>Confirm OTP</button>
      </div>
    );
  },
}));

describe("RegistrationPanel role routing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls submitTeacherRegistration when role is teacher", async () => {
    const { container } = render(<RegistrationPanel role="teacher" onBack={vi.fn()} />);

    fireEvent.change(container.querySelector('input[name="fullName"]')!, { target: { value: "Teacher Jane" } });
    fireEvent.change(container.querySelector('input[name="username"]')!, { target: { value: "teacher_jane" } });
    fireEvent.change(container.querySelector('input[name="email"]')!, { target: { value: "jane@tift.edu" } });
    fireEvent.change(container.querySelector('input[name="password"]')!, { target: { value: "Password123" } });
    fireEvent.change(container.querySelector('input[name="confirmPassword"]')!, { target: { value: "Password123" } });

    const captchaText = container.textContent || "";
    const match = captchaText.match(/What is (\d+) \+ (\d+)\?/);
    if (match) {
      const sum = (parseInt(match[1]) + parseInt(match[2])).toString();
      fireEvent.change(container.querySelector('input[placeholder="?"]')!, { target: { value: sum } });
    }

    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() => {
      expect(screen.getByTestId("otp-modal")).toBeDefined();
    });

    fireEvent.click(screen.getByText("Confirm OTP"));

    await waitFor(() => {
      expect(api.submitTeacherRegistration).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Teacher Jane",
          username: "teacher_jane",
          email: "jane@tift.edu",
        })
      );
      expect(api.submitRegistrationApplication).not.toHaveBeenCalled();
    });
  });

  it("calls submitLibraryStudentRegistration when role is library", async () => {
    const { container } = render(<RegistrationPanel role="library" onBack={vi.fn()} />);

    fireEvent.change(container.querySelector('input[name="fullName"]')!, { target: { value: "Lib User" } });
    fireEvent.change(container.querySelector('input[name="username"]')!, { target: { value: "lib_user" } });
    fireEvent.change(container.querySelector('input[name="email"]')!, { target: { value: "lib@tift.edu" } });
    fireEvent.change(container.querySelector('input[name="password"]')!, { target: { value: "Password123" } });
    fireEvent.change(container.querySelector('input[name="confirmPassword"]')!, { target: { value: "Password123" } });

    const captchaText = container.textContent || "";
    const match = captchaText.match(/What is (\d+) \+ (\d+)\?/);
    if (match) {
      const sum = (parseInt(match[1]) + parseInt(match[2])).toString();
      fireEvent.change(container.querySelector('input[placeholder="?"]')!, { target: { value: sum } });
    }

    fireEvent.submit(container.querySelector("form")!);

    await waitFor(() => {
      expect(screen.getByTestId("otp-modal")).toBeDefined();
    });

    fireEvent.click(screen.getByText("Confirm OTP"));

    await waitFor(() => {
      expect(api.submitLibraryStudentRegistration).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Lib User",
          username: "lib_user",
          email: "lib@tift.edu",
        })
      );
      expect(api.submitRegistrationApplication).not.toHaveBeenCalled();
    });
  });
});
