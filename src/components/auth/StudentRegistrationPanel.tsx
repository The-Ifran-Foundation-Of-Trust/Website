"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, ArrowRight, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";

interface StudentRegistrationPanelProps {
  onBack: () => void;
}

export function StudentRegistrationPanel({ onBack }: StudentRegistrationPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
<<<<<<< HEAD
    const selectedClass = (formData.get("class") as string) || "";
    const data = {
      name: (formData.get("name") as string) || "",
      username: (formData.get("username") as string) || "",
      email: (formData.get("email") as string) || "",
      password: (formData.get("password") as string) || "",
      description: (formData.get("description") as string) || "",
      class: selectedClass,
      requestedClass: selectedClass,
=======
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
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
    };

    try {
      const response = await api.submitRegistrationApplication(data);
      if (response.success) {
        setIsSuccess(true);
      } else {
        setError(response.message || "Failed to submit application.");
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
          Application Submitted!
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-gray-500 mb-8 max-w-sm"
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
    <div className="relative w-full h-full flex flex-col justify-center px-8 md:px-14">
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
      >
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 mb-2 mt-14 md:mt-6">
          New Registration
        </h1>
        <p className="text-gray-500 mb-8 text-sm">
          Submit an application to join the institute.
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
        <Input
          id="reg-fullName"
          name="fullName"
          label="Full Name"
          placeholder="e.g. Rohan Sharma"
          required
          disabled={isLoading}
        />

        <Input
          id="reg-name"
          name="name"
          label="Full Name"
          placeholder="Rohan Sharma"
          required
          disabled={isLoading}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            id="reg-username"
            name="username"
            label="Desired Username"
            placeholder="rohan_sharma"
            required
            disabled={isLoading}
          />
          <Input
            id="reg-email"
            name="email"
            label="Email Address"
            type="email"
            placeholder="rohan@tift.edu"
            required
            disabled={isLoading}
          />
        </div>

        <Input
          id="reg-password"
          name="password"
          label="Password"
          type="password"
          placeholder="••••••••"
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            id="reg-password"
            name="password"
            label="Password"
            type="password"
            placeholder="At least 8 characters"
            required
            disabled={isLoading}
<<<<<<< HEAD
          >
            <option value="" disabled>Select Class...</option>
            <option value="10-A">10-A</option>
            <option value="10-B">10-B</option>
            <option value="11-A">11-A</option>
            <option value="12-A">12-A</option>
            <option value="Class VI">Class VI</option>
            <option value="Class IX">Class IX</option>
            <option value="Class XI">Class XI</option>
          </select>
=======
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
>>>>>>> 638f579d2de093283737eb766929841a0eefb986
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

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
