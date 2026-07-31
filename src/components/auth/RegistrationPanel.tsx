"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";

interface RegistrationPanelProps {
  onBack: () => void;
  role: "teacher" | "library";
}

export function RegistrationPanel({ onBack, role }: RegistrationPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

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
<<<<<<< HEAD
      name: (formData.get("fullName") as string) || "",
      username: (formData.get("username") as string) || "",
      email: (formData.get("email") as string) || "",
      password,
      phone: (formData.get("phone") as string) || null,
=======
      name: formData.get("fullName") as string,
      username: formData.get("username") as string,
      email: formData.get("email") as string,
      password: password,
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
    };

    try {
      const response = role === "teacher" 
        ? await api.submitTeacherRegistration(data)
        : await api.submitLibraryStudentRegistration(data);
        
      if (response.success) {
        setIsSuccess(true);
      } else {
        setError(response.message || "Failed to submit registration.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="relative w-full h-full flex flex-col justify-center items-center px-8 text-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle2 className="w-10 h-10 text-indigo-600" />
        </motion.div>
        <motion.h2 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-2xl font-bold text-gray-900 mb-3"
        >
          Request Submitted
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-gray-500 mb-8 max-w-sm"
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
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 mb-2 mt-14 md:mt-6">
          {role === "teacher" ? "Register as Teacher" : "Register as Library Student"}
        </h1>
        <p className="text-gray-500 mb-8 text-sm">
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

        {error && <p className="text-sm text-red-500">{error}</p>}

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
