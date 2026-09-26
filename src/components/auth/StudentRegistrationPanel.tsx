"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { InlineOtpVerification } from "./InlineOtpVerification";

interface StudentRegistrationPanelProps {
  onBack: () => void;
}

export function StudentRegistrationPanel({ onBack }: StudentRegistrationPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  // OTP State
  const [showOtp, setShowOtp] = useState(false);
  const [registrationEmail, setRegistrationEmail] = useState("");
  const [pendingRegistrationData, setPendingRegistrationData] = useState<{
    name: string;
    username: string;
    email: string;
    password: string;
    requestedClass: string;
  } | null>(null);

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
      requestedClass: (formData.get("requestedClass") as string) || "Class VI",
    };

    try {
      // Send the OTP to the provided email via Backend API
      const otpResponse = await api.requestOtp(data.email);
      if (!otpResponse.success) {
        setError(otpResponse.message || "Failed to send OTP. Please try again.");
        setIsLoading(false);
        return;
      }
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
      await api.verifyOtp(registrationEmail, otp);
      if (!pendingRegistrationData) return false;

      const response = await api.submitRegistrationApplication(pendingRegistrationData);

      if (response.success) {
        setShowOtp(false);
        setIsSuccess(true);
        return true;
      } else {
        setError(response.message || "Failed to submit application.");
        setShowOtp(false);
        return false;
      }
    } catch (err: any) {
      setError(err.message || "Verification failed.");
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
        backLabel="Edit registration details"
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
          Application Submitted!
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-gray-500 dark:text-slate-400 mb-8 max-w-sm"
        >
          Your registration request has been sent to the administration. You will be able to log in once a teacher accepts your application.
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
    <div className="relative w-full flex flex-col justify-start px-6 sm:px-10 py-6 pb-8">
      {/* Header with integrated Back Button */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="flex items-center gap-3 mb-4 shrink-0"
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="rounded-full shrink-0 text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-white"
          aria-label="Go back to login"
          disabled={isLoading}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
            Student Registration
          </h1>
          <p className="text-gray-500 dark:text-slate-400 text-xs">
            Submit an application to join the academic cohort.
          </p>
        </div>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="space-y-3.5 flex-1"
        onSubmit={handleSubmit}
      >
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-sm font-medium">
            {error}
          </div>
        )}
        <Input
          id="reg-fullName"
          name="fullName"
          label="Full Name"
          placeholder="e.g. Rohan Sharma"
          required
          disabled={isLoading}
        />

        <Input
          id="reg-username"
          name="username"
          label="Desired Username"
          placeholder="e.g. rohan_sharma"
          required
          disabled={isLoading}
        />
        
        <Input
          id="reg-email"
          name="email"
          label="Email Address"
          placeholder="e.g. rohan@example.com"
          type="email"
          required
          disabled={isLoading}
        />

        <div className="space-y-1.5">
          <label htmlFor="reg-requestedClass" className="block text-sm font-medium text-gray-600 dark:text-gray-300 ml-1">
            Target Class
          </label>
          <select
            id="reg-requestedClass"
            name="requestedClass"
            required
            disabled={isLoading}
            className="w-full px-3 py-2 border border-gray-300 rounded-xl bg-white dark:bg-slate-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 text-sm"
          >
            <option value="">Select a class...</option>
            <option value="Class VI">Class VI</option>
            <option value="Class IX">Class IX</option>
            <option value="Class XI">Class XI</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            id="reg-password"
            name="password"
            label="Password"
            type="password"
            placeholder="At least 8 characters"
            required
            disabled={isLoading}
          />
          <Input
            id="reg-confirmPassword"
            name="confirmPassword"
            label="Confirm Password"
            type="password"
            placeholder="Confirm password"
            required
            disabled={isLoading}
          />
        </div>

        {/* Custom Captcha */}
        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4 mt-2">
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

        <div className="pt-2">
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
                Submit Application
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </Button>
        </div>
      </motion.form>
    </div>
  );
}
