"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShieldCheck, Loader2 } from "lucide-react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";

interface OTPModalProps {
  isOpen: boolean;
  email: string;
  onVerify: (otp: string) => Promise<boolean>;
  onClose: () => void;
  onResend: () => void;
}

export function OTPModal({ isOpen, email, onVerify, onClose, onResend }: OTPModalProps) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOtp(["", "", "", "", "", ""]);
      setError("");
      // Focus first input on next tick
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [isOpen]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) {
      // Handle paste
      const pastedData = value.replace(/[^0-9]/g, "").slice(0, 6).split("");
      if (pastedData.length > 0) {
        const newOtp = [...otp];
        pastedData.forEach((char, i) => {
          if (index + i < 6) newOtp[index + i] = char;
        });
        setOtp(newOtp);
        // Focus the next empty input or the last one
        const nextIndex = Math.min(index + pastedData.length, 5);
        inputRefs.current[nextIndex]?.focus();
      }
      return;
    }

    if (!/^[0-9]*$/.test(value)) return; // Only allow numbers

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto focus next input
    if (value !== "" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && otp[index] === "" && index > 0) {
      // Focus previous input on backspace if current is empty
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const fullOtp = otp.join("");
    
    if (fullOtp.length !== 6) {
      setError("Please enter all 6 digits.");
      return;
    }

    setIsLoading(true);
    setError("");
    
    try {
      const success = await onVerify(fullOtp);
      if (!success) {
        setError("Invalid OTP. Please try again.");
      }
    } catch (err: any) {
      setError(err.message || "Verification failed.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
            onClick={() => !isLoading && onClose()}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md max-h-[90vh] bg-white dark:bg-[#080d1a] rounded-3xl shadow-2xl border border-slate-200/90 dark:border-slate-800 z-[101] overflow-hidden transition-colors duration-200"
          >
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 tracking-tight">
                  <ShieldCheck className="w-5 h-5 text-emerald-500" /> Verify Your Email
                </h2>
              </div>
              <button 
                onClick={onClose}
                disabled={isLoading}
                aria-label="Close verification modal"
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 rounded-full transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 md:p-8 space-y-6">
              <div className="text-center space-y-1.5">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Enter the 6-digit verification code sent to
                </p>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Code sent to:
                </p>
                <p className="font-semibold text-slate-900 dark:text-white text-base break-all">{email}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex justify-center gap-2 md:gap-3">
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => { inputRefs.current[index] = el; }}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      autoComplete="one-time-code"
                      value={digit}
                      onChange={(e) => handleChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      disabled={isLoading}
                      className={`w-11 h-13 md:w-12 md:h-14 text-center text-xl font-bold rounded-xl border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 bg-white dark:bg-[#050505] shadow-sm ${
                        error 
                          ? 'border-red-400 text-red-600 focus:border-red-500 dark:border-red-500' 
                          : 'border-gray-300 dark:border-slate-600/90 text-slate-900 dark:text-white focus:border-emerald-500 dark:focus:border-emerald-400'
                      }`}
                    />
                  ))}
                </div>

                {error && (
                  <p className="text-sm text-red-500 font-medium text-center animate-shake">
                    {error}
                  </p>
                )}

                <Button 
                  type="submit" 
                  disabled={isLoading || otp.join("").length !== 6}
                  className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white rounded-xl font-semibold shadow-lg shadow-emerald-600/25 border border-emerald-400/20 disabled:opacity-50"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    "Verify & Continue"
                  )}
                </Button>
              </form>

              <div className="text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Didn't receive the code?{" "}
                  <button 
                    type="button" 
                    onClick={onResend}
                    disabled={isLoading}
                    className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline disabled:opacity-50"
                  >
                    Resend
                  </button>
                </p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
