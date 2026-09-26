"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { InlineOtpVerification } from "./InlineOtpVerification";

interface RegistrationPanelProps {
  onBack: () => void;
  role: "teacher" | "library";
}

export function RegistrationPanel({ onBack, role }: RegistrationPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  
  // OTP State
  const [showOtp, setShowOtp] = useState(false);
  const [registrationEmail, setRegistrationEmail] = useState("");
  const [pendingRegistrationData, setPendingRegistrationData] = useState<{ name: string; username: string; email: string; password: string } | null>(null);
  
  // Custom Captcha State
  const [num1, setNum1] = useState(0);
  const [num2, setNum2] = useState(0);
  const [captchaInput, setCaptchaInput] = useState("");

  const generateCaptcha = () => {
    setNum1(Math.floor(Math.random() * 10) + 1); // 1-10
    setNum2(Math.floor(Math.random() * 10) + 1); // 1-10
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    generateCaptcha();
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (captchaInput !== (num1 + num2).toString()) {
      setError("Incorrect security puzzle answer. Are you a robot?");
      generateCaptcha();
      setCaptchaInput("");
      setIsLoading(false);
      return;
    }

    const formData = new FormData(e.currentTarget);
    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      setIsLoading(false);
      return;
    }

    const data = {
      name: formData.get("fullName") as string,
      username: formData.get("username") as string,
      email: formData.get("email") as string,
      password: password,
    };

    try {
      await api.requestOtp(data.email);
      setRegistrationEmail(data.email);
      setPendingRegistrationData(data);
      setShowOtp(true);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (otp: string): Promise<boolean> => {
    try {
      // 1. Verify OTP with Backend — throws on failure
      await api.verifyOtp(registrationEmail, otp);

      if (!pendingRegistrationData) return false;

      // 2. Actually submit the registration now that email is verified based on role
      let response;
      if (role === "teacher") {
        response = await api.submitTeacherRegistration(pendingRegistrationData);
      } else if (role === "library") {
        response = await api.submitLibraryStudentRegistration(pendingRegistrationData);
      } else {
        response = await api.submitRegistrationApplication(pendingRegistrationData);
      }

      if (response.success) {
        setShowOtp(false);
        setIsSuccess(true);
        return true;
      } else {
        setError(response.message || "Failed to submit application.");
        setShowOtp(false);
        return false;
      }
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  if (showOtp) {
    return (
      <InlineOtpVerification
        email={registrationEmail}
        onVerify={handleVerifyOtp}
        onBack={() => setShowOtp(false)}
        onResend={() => api.requestOtp(registrationEmail)}
        title="Verify Your Email"
        subtitle="Enter the 6-digit verification code sent to"
        backLabel="Edit application details"
      />
    );
  }

  if (isSuccess) {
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
          Request Submitted
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-gray-500 dark:text-slate-400 mb-8 max-w-sm"
        >
          Your registration request has been submitted successfully. An administrator will review your request. You will be notified once your account is approved.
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
    <div className="relative w-full h-full flex flex-col justify-center px-8 md:px-14 overflow-y-auto custom-scrollbar py-12">

      {/* Back button */}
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
          aria-label="Go back to login"
          disabled={isLoading}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-4"
      >
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 dark:text-white mb-2 mt-14 md:mt-6">
          {role === "teacher" ? "Register as Teacher" : "Register as Library Student"}
        </h1>
        <p className="text-gray-500 dark:text-slate-400 mb-8 text-sm">
          Submit your application to gain access to the portal.
        </p>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
        onSubmit={handleSubmit}
      >
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}
        <div className="grid grid-cols-2 gap-4">
          <Input
            id="reg-fullname"
            name="fullName"
            label="Full Name"
            required
            disabled={isLoading}
          />
          <Input
            id="reg-username2"
            name="username"
            label="Username"
            required
            disabled={isLoading}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <Input
            id="reg-email2"
            name="email"
            label="Email Address"
            type="email"
            required
            disabled={isLoading}
          />
          <Input
            id="reg-phone"
            name="phone"
            label="Phone Number (Optional)"
            type="tel"
            disabled={isLoading}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            id="reg-pass2"
            name="password"
            label="Password"
            type="password"
            required
            disabled={isLoading}
          />
          <Input
            id="reg-conf-pass"
            name="confirmPassword"
            label="Confirm Password"
            type="password"
            required
            disabled={isLoading}
          />
        </div>

        {/* Custom Captcha */}
        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
          <div className="flex-1">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">Human Verification</p>
            <p className="text-xs text-slate-500">What is {num1} + {num2}?</p>
          </div>
          <div className="w-24">
            <Input 
              value={captchaInput}
              onChange={(e) => setCaptchaInput(e.target.value)}
              placeholder="?"
              required
              disabled={isLoading}
              className="text-center font-bold"
            />
          </div>
        </div>

        {error && <p className="text-sm text-red-500 font-medium">{error}</p>}

        <div className="pt-2 pb-8">
          <Button
            variant="primary"
            size="lg"
            className="w-full group"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                Submit Registration
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </Button>
        </div>
      </motion.form>
    </div>
  );
}
