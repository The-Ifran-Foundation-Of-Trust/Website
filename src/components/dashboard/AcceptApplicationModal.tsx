"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { api, Application } from "@/lib/api";

interface AcceptApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: Application;
  onSuccess: () => void;
}

export function AcceptApplicationModal({ isOpen, onClose, application, onSuccess }: AcceptApplicationModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    previousFocusRef.current = document.activeElement as HTMLElement;
    const modal = modalRef.current;
    if (!modal) return;
    
    const focusableSelectors = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusableElements = Array.from(modal.querySelectorAll<HTMLElement>(focusableSelectors));
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];
    
    firstFocusable?.focus();
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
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
    const rollNo = formData.get("rollNo") as string;
    
    try {
      const response = await api.approveApplication(application.id, {
        rollNo: rollNo || undefined,
      });

      if (response.success) {
        onSuccess();
      } else {
        setError("Failed to accept application.");
      }
    } catch {
      setError("An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4">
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
                <h2 className="text-xl font-semibold text-gray-900">Accept Application</h2>
                <p className="text-sm text-gray-500 mt-1">Creating account for <span className="font-medium text-emerald-600">{application?.username}</span> in {application?.class}</p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

<<<<<<< HEAD
            <form className="p-8 space-y-5" onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  id="accept-password"
                  name="password"
                  label="Assign Password"
                  type="password"
                  required
                  disabled={isLoading}
                />
                <Input
                  id="accept-confirm"
                  name="confirmPassword"
                  label="Confirm Password"
                  type="password"
                  required
                  disabled={isLoading}
                  error={error === "Passwords do not match" ? error : undefined}
                />
              </div>
              
              <Input
                id="accept-email"
                name="email"
                label="Email (Optional)"
                type="email"
                placeholder="student@tift.edu"
                disabled={isLoading}
              />
=======
          <form className="p-8 space-y-5" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-4">
              <Input
                id="accept-rollno"
                name="rollNo"
                label="Assign Roll Number (Optional)"
                placeholder="e.g. CS2024-001"
                disabled={isLoading}
              />
            </div>
>>>>>>> 638f579d2de093283737eb766929841a0eefb986

              {error && error !== "Passwords do not match" && <p className="text-sm text-red-500 font-medium">{error}</p>}

              <div className="pt-4 flex justify-end space-x-3">
                <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2 inline" />
                  ) : null}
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
