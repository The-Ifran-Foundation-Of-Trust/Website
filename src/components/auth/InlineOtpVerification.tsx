"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, ShieldCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface InlineOtpVerificationProps {
  email: string;
  onVerify: (otp: string) => Promise<boolean>;
  onBack: () => void;
  onResend?: () => Promise<void> | void;
  title?: string;
  subtitle?: string;
  backLabel?: string;
}

export function InlineOtpVerification({
  email,
  onVerify,
  onBack,
  onResend,
  title = "Verify Your Email",
  subtitle = "Enter the 6-digit verification code sent to",
  backLabel = "Change email",
}: InlineOtpVerificationProps) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(30);
  const [isResending, setIsResending] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Focus the first input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRefs.current[0]?.focus();
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  // 30-second resend cooldown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Mask email e.g. "student123@domain.com" -> "stu***@domain.com"
  const maskEmail = (rawEmail: string) => {
    if (!rawEmail || !rawEmail.includes("@")) return rawEmail;
    const [name, domain] = rawEmail.split("@");
    if (name.length <= 3) return `${name.charAt(0)}***@${domain}`;
    return `${name.slice(0, 3)}***@${domain}`;
  };

  const handleChange = (index: number, value: string) => {
    setError("");
    if (value.length > 1) {
      // Handle paste
      const pasted = value.replace(/[^0-9]/g, "").slice(0, 6).split("");
      if (pasted.length > 0) {
        const nextOtp = [...otp];
        pasted.forEach((char, i) => {
          if (index + i < 6) nextOtp[index + i] = char;
        });
        setOtp(nextOtp);
        const nextFocus = Math.min(index + pasted.length, 5);
        inputRefs.current[nextFocus]?.focus();
      }
      return;
    }

    if (!/^[0-9]*$/.test(value)) return;

    const nextOtp = [...otp];
    nextOtp[index] = value;
    setOtp(nextOtp);

    // Auto-advance
    if (value !== "" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (otp[index] === "" && index > 0) {
        inputRefs.current[index - 1]?.focus();
      } else {
        const nextOtp = [...otp];
        nextOtp[index] = "";
        setOtp(nextOtp);
      }
    } else if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < 5) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, 6);
    if (!pasted) return;

    const nextOtp = [...otp];
    pasted.split("").forEach((char, i) => {
      if (i < 6) nextOtp[i] = char;
    });
    setOtp(nextOtp);
    const focusTarget = Math.min(pasted.length, 5);
    inputRefs.current[focusTarget]?.focus();
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const fullOtp = otp.join("");
    if (fullOtp.length !== 6) {
      setError("Please enter the complete 6-digit code.");
      return;
    }

    setIsVerifying(true);
    setError("");

    try {
      const ok = await onVerify(fullOtp);
      if (!ok) {
        setError("Invalid verification code. Please check the code and try again.");
      }
    } catch (err: any) {
      setError(err?.message || "Failed to verify code. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || isResending) return;
    setIsResending(true);
    setError("");
    setResendSuccess(false);

    try {
      if (onResend) {
        await onResend();
      }
      setResendSuccess(true);
      setCountdown(30);
      setTimeout(() => setResendSuccess(false), 4000);
    } catch (err: any) {
      setError(err?.message || "Failed to resend code. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="relative w-full h-full flex flex-col justify-center px-4 sm:px-6 md:px-8 py-4"
    >
      {/* Top Tag & Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-300 mb-3">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Security Verification</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-2">
          {title}
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400">
          {subtitle}
        </p>
        <p className="text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-1 font-mono tracking-wide">
          {maskEmail(email)}
        </p>
      </div>

      {/* Error / Resend Notification */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200/80 dark:border-red-800/40 text-xs font-medium text-red-600 dark:text-red-400 text-center"
        >
          {error}
        </motion.div>
      )}

      {resendSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/40 text-xs font-medium text-emerald-700 dark:text-emerald-300 text-center"
        >
          A fresh verification code has been dispatched to your email.
        </motion.div>
      )}

      {/* 6 OTP Input Boxes */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex justify-center items-center gap-2 sm:gap-3" onPaste={handlePaste}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              disabled={isVerifying}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className={`w-10 h-12 sm:w-12 sm:h-14 text-center text-lg sm:text-xl font-bold font-mono rounded-xl border transition-all duration-200 outline-none ${
                error
                  ? "border-red-400 dark:border-red-500 bg-red-50/40 dark:bg-red-950/20 text-red-600 dark:text-red-300"
                  : digit
                  ? "border-emerald-500/80 dark:border-emerald-500 bg-emerald-50/20 dark:bg-[#050505] text-gray-900 dark:text-white"
                  : "border-gray-200 dark:border-slate-700/80 bg-white dark:bg-[#050505] text-gray-900 dark:text-white hover:border-gray-300 dark:hover:border-slate-600"
              } focus:border-emerald-500 dark:focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:focus:ring-emerald-500/25 shadow-sm disabled:opacity-50`}
            />
          ))}
        </div>

        {/* Primary Action Button */}
        <div className="space-y-3">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full group shadow-md shadow-emerald-600/20"
            disabled={isVerifying || otp.join("").length !== 6}
          >
            {isVerifying ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                <span>Verifying...</span>
              </>
            ) : (
              <>
                <span>Verify OTP</span>
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </Button>

          {/* Secondary Action: Return to Previous Step */}
          <button
            type="button"
            onClick={onBack}
            disabled={isVerifying}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-gray-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </button>
        </div>

        {/* Resend Action */}
        <div className="pt-2 text-center border-t border-gray-100 dark:border-slate-800/80">
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Didn't receive the code?{" "}
            {countdown > 0 ? (
              <span className="font-semibold text-gray-400 dark:text-slate-500">
                Resend in {countdown}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending}
                className="font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors inline-flex items-center gap-1"
              >
                {isResending ? (
                  <>
                    <RefreshCw className="w-3 h-3 animate-spin" />
                    <span>Resending...</span>
                  </>
                ) : (
                  <span>Resend Code</span>
                )}
              </button>
            )}
          </p>
        </div>
      </form>
    </motion.div>
  );
}
