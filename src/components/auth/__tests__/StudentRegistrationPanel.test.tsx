import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { StudentRegistrationPanel } from "../StudentRegistrationPanel";
import { api } from "@/lib/api";

vi.mock("@/lib/api", () => ({
  api: {
    requestOtp: vi.fn().mockResolvedValue({ success: true }),
    verifyOtp: vi.fn().mockResolvedValue({ success: true }),
    submitRegistrationApplication: vi.fn().mockResolvedValue({ success: true }),
  },
}));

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

describe("StudentRegistrationPanel requestedClass", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("includes requestedClass from dropdown in submission payload", async () => {
    const { container } = render(<StudentRegistrationPanel onBack={vi.fn()} />);

    fireEvent.change(container.querySelector('input[name="fullName"]')!, { target: { value: "Rohan Sharma" } });
    fireEvent.change(container.querySelector('input[name="username"]')!, { target: { value: "rohan_sharma" } });
    fireEvent.change(container.querySelector('input[name="email"]')!, { target: { value: "rohan@tift.edu" } });
    fireEvent.change(container.querySelector('select[name="requestedClass"]')!, { target: { value: "Class IX" } });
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
      expect(api.submitRegistrationApplication).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Rohan Sharma",
          username: "rohan_sharma",
          email: "rohan@tift.edu",
          requestedClass: "Class IX",
        })
      );
    });
  });

  it("renders only Class VI, Class IX, and Class XI in requestedClass options", () => {
    const { container } = render(<StudentRegistrationPanel onBack={vi.fn()} />);
    const options = Array.from(container.querySelectorAll('select[name="requestedClass"] option'))
      .map((o) => (o as HTMLOptionElement).value)
      .filter((v) => v !== "");
    expect(options).toEqual(["Class VI", "Class IX", "Class XI"]);
  });
});
