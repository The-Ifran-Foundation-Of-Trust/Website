import { useFocusTrap } from "../useFocusTrap";

export function testUseFocusTrapContract() {
  const options = { isOpen: true, onClose: () => {} };
  if (typeof useFocusTrap !== "function") {
    throw new Error("useFocusTrap MUST be a function");
  }
  if (!options.isOpen) {
    throw new Error("options.isOpen MUST be boolean true");
  }
  return true;
}
