"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { api } from "@/lib/api";

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddStudentModal({ isOpen, onClose }: AddStudentModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement;
    const modal = modalRef.current;
    if (!modal) return;

    const focusableSelectors = 'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"]):not(:disabled)';
    const initialFocusable = modal.querySelectorAll<HTMLElement>(focusableSelectors);
    initialFocusable[0]?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        // Query dynamically so disabled state changes (e.g. isLoading) are reflected
        const focusableElements = Array.from(modal.querySelectorAll<HTMLElement>(focusableSelectors));
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];
        if (!firstFocusable) return;
        if (e.shiftKey) {
          if (document.activeElement === firstFocusable) {
            e.preventDefault();
            lastFocusable?.focus();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            e.preventDefault();
            firstFocusable?.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirm-password") as string;
    
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    try {
      await api.createStudent({
        name: (formData.get("name") as string) || "",
        username: (formData.get("username") as string) || "",
        email: (formData.get("email") as string) || "",
        password,
        class: (formData.get("class") as string) || "",
      });
      onClose();
    } catch {
      setError("Failed to create student.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0"
            onClick={onClose}
          />
          
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
            className="relative w-full max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-8 py-6 border-b border-gray-100 bg-gray-50/50">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Add New Student</h2>
                <p className="text-sm text-gray-500 mt-1">Create a new student account</p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form className="p-8 space-y-5" onSubmit={handleSubmit}>
              <Input
                id="name"
                name="name"
                label="Full Name"
                placeholder="Rohan Sharma"
                required
              />

              <div className="grid grid-cols-2 gap-4">
                <Input
                  id="username"
                  name="username"
                  label="Username"
                  placeholder="student_vi"
                  required
                />
                
                <Input
                  id="email"
                  name="email"
                  label="Email Address"
                  type="email"
                  placeholder="student@tift.edu"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  id="password"
                  name="password"
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  required
                />
                <Input
                  id="confirm-password"
                  name="confirm-password"
                  label="Confirm Password"
                  type="password"
                  placeholder="••••••••"
                  required
                  error={error === "Passwords do not match" ? error : undefined}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="student-class-select" className="block text-sm font-medium text-gray-700">Class</label>
                <select 
                  id="student-class-select"
                  name="class"
                  className="block w-full pl-3 pr-10 py-2.5 border border-gray-200 rounded-xl leading-5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm shadow-sm transition-shadow appearance-none"
                  required
                  defaultValue=""
                >
                  <option value="" disabled>Select Class...</option>
                  <option value="Class VI">Class VI</option>
                  <option value="Class IX">Class IX</option>
                  <option value="Class XI">Class XI</option>
                </select>
              </div>

              {error && error !== "Passwords do not match" && <p className="text-sm text-red-500 font-medium">{error}</p>}

              <div className="pt-4 flex justify-end space-x-3">
                <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={isLoading}>
                  {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-1.5 inline" /> : null}
                  Create Student
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
