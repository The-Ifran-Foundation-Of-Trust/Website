"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

interface TeacherPanelProps {
  onBack: () => void;
  onLoginSuccess: () => void;
  onRegister: () => void;
  onForgotPassword?: () => void;
}

export function TeacherPanel({ onBack, onLoginSuccess, onRegister, onForgotPassword }: TeacherPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    try {
      const response = await api.login({
        username: username,
        password: password,
        role: "TEACHER"
      });

      if (response.success) {
        onLoginSuccess();
      } else {
        setError(response.message || "Login failed");
        setIsLoading(false);
      }
    } catch (err) {
      setError("An unexpected error occurred.");
      setIsLoading(false);
    }
  };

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
          aria-label="Go back to role selection"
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
          Teacher Portal
        </h1>
        <p className="text-gray-500 dark:text-slate-400 mb-8 text-sm">
          Enter your credentials to access your dashboard.
        </p>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
        onSubmit={handleSubmit}
      >
        <Input
          id="teacher-username"
          name="username"
          label="Username"
          placeholder="e.g. jsmith_math"
          autoComplete="username"
          required
          disabled={isLoading}
        />

        <Input
          id="teacher-email"
          name="email"
          label="Email Address"
          placeholder="teacher@tift.edu"
          autoComplete="email"
          disabled={isLoading}
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between ml-1">
            <label
              htmlFor="teacher-password"
              className="block text-sm font-medium text-gray-600 dark:text-slate-300"
            >
              Password
            </label>
            <button
              type="button"
              onClick={onForgotPassword}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
            >
              Forgot password?
            </button>
          </div>
          <Input
            id="teacher-password"
            name="password"
            placeholder="••••••••"
            type="password"
            autoComplete="current-password"
            required
            disabled={isLoading}
            error={error}
          />
        </div>

        <div className="pt-2 space-y-3">
          <Button
            variant="primary"
            size="lg"
            className="w-full group"
            type="submit"
            formNoValidate
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                Login
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="lg"
            className="w-full"
            type="button"
            onClick={onRegister}
            disabled={isLoading}
          >
            Apply for Registration
          </Button>
        </div>
      </motion.form>
    </div>
  );
}
