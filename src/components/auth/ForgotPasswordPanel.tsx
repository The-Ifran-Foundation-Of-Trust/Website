"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, ArrowRight, Loader2, CheckCircle2, Mail, Lock } from "lucide-react";
import { api } from "@/lib/api";
import { InlineOtpVerification } from "./InlineOtpVerification";

interface ForgotPasswordPanelProps {
  onBack: () => void;
  role?: string;
}

export function ForgotPasswordPanel({ onBack, role }: ForgotPasswordPanelProps) {
  const [step, setStep] = useState<"email" | "otp" | "reset" | "success">("email");
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  
  // OTP State
  const [resetToken, setResetToken] = useState("");
  
  // Password State
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    
    setIsLoading(true);
    setError("");
    
    try {
      const res = await api.forgotPassword(email);
      if (res && res.success !== false) {
        setStep("otp");
      } else {
        setError(res?.message || "Failed to process password reset request for that email.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to find account with that email.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (otp: string): Promise<boolean> => {
    try {
      const verifyRes = await api.verifyOtp(email, otp);
      // The backend returns a password reset token upon successful verification
      if (verifyRes && verifyRes.token) {
        setResetToken(verifyRes.token);
      }
      setStep("reset");
      return true;
    } catch (err: any) {
      setError(err.message || "Invalid OTP code.");
      return false;
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await api.resetPassword(resetToken, password);
      if (res && res.success !== false) {
        setStep("success");
      } else {
        setError(res?.message || "Failed to reset password.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to reset password.");
    } finally {
      setIsLoading(false);
    }
  };

  if (step === "otp") {
    return (
      <InlineOtpVerification
        email={email}
        onVerify={handleVerifyOtp}
        onBack={() => setStep("email")}
        onResend={() => api.forgotPassword(email)}
        title="Reset Password Verification"
        subtitle="Enter the 6-digit verification code sent to"
        backLabel="Change email"
      />
    );
  }

  if (step === "success") {
    return (
      <div className="relative w-full h-full flex flex-col justify-center items-center px-8 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/60 rounded-full flex items-center justify-center mb-6 border border-emerald-200 dark:border-emerald-800/40"
        >
          <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
        </motion.div>
        <motion.h2 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-2xl font-bold text-gray-900 dark:text-white mb-3"
        >
          Password Reset Complete
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-gray-500 dark:text-slate-400 mb-8 max-w-sm"
        >
          Your password has been successfully updated. You can now use your new password to log in.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Login
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full flex flex-col justify-center px-8 md:px-14">

      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-6 left-6"
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="rounded-full"
          disabled={isLoading}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 dark:text-white mb-2 mt-14 md:mt-6">
          {step === "email" ? "Forgot Password" : "Create New Password"}
        </h1>
        <p className="text-gray-500 dark:text-slate-400 mb-8 text-sm">
          {step === "email" 
            ? "Enter your verified email address and we will send you a 6-digit OTP code to reset your password."
            : "Enter a strong, secure new password for your account."}
        </p>
      </motion.div>

      {step === "email" ? (
        <motion.form
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
          onSubmit={handleSendOTP}
        >
          <div className="relative">
            <Mail className="absolute top-1/2 -translate-y-1/2 left-4 w-5 h-5 text-gray-400" />
            <Input
              id="reset-email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@tift.edu"
              type="email"
              required
              disabled={isLoading}
              className="pl-11"
            />
          </div>

          {error && <p className="text-sm text-red-500 font-medium">{error}</p>}

          <div className="pt-4">
            <Button
              variant="primary"
              size="lg"
              className="w-full group"
              type="submit"
              disabled={isLoading || !email}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Send Verification Code
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </Button>
          </div>
        </motion.form>
      ) : (
        <motion.form
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
          onSubmit={handleResetPassword}
        >
          <div className="relative">
            <Lock className="absolute top-[38px] left-4 w-5 h-5 text-gray-400 z-10" />
            <Input
              id="new-pass"
              label="New Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="••••••••"
              required
              disabled={isLoading}
              className="pl-11"
            />
          </div>
          <div className="relative">
            <Lock className="absolute top-[38px] left-4 w-5 h-5 text-gray-400 z-10" />
            <Input
              id="confirm-new-pass"
              label="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              type="password"
              placeholder="••••••••"
              required
              disabled={isLoading}
              className="pl-11"
            />
          </div>

          {error && <p className="text-sm text-red-500 font-medium">{error}</p>}

          <div className="pt-4">
            <Button
              variant="primary"
              size="lg"
              className="w-full group"
              type="submit"
              disabled={isLoading || !password || !confirmPassword}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Reset Password
                  <CheckCircle2 className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </motion.form>
      )}
    </div>
  );
}
