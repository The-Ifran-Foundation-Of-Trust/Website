import { describe, it, expect } from "vitest";
import { useFocusTrap } from "../useFocusTrap";

describe("useFocusTrap", () => {
  it("exports useFocusTrap as a function", () => {
    expect(typeof useFocusTrap).toBe("function");
  });
});
