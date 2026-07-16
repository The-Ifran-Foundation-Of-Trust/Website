"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface StudentPanelProps {
  onBack: () => void;
}

export function StudentPanel({ onBack }: StudentPanelProps) {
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
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 mb-2 mt-6">
          Student Portal
        </h1>
        <p className="text-gray-500 mb-8 text-sm">
          Enter your student ID to access your dashboard.
        </p>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-5"
        onSubmit={(e) => e.preventDefault()}
      >
        <Input
          id="student-id"
          label="Student ID"
          placeholder="e.g. S-123456"
          autoComplete="username"
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between ml-1">
            <label
              htmlFor="student-pin"
              className="block text-sm font-medium text-gray-600"
            >
              PIN / Password
            </label>
            <button
              type="button"
              className="text-xs text-gray-400 hover:text-primary-600 transition-colors"
            >
              Forgot PIN?
            </button>
          </div>
          <Input
            id="student-pin"
            placeholder="••••••••"
            type="password"
            autoComplete="current-password"
          />
        </div>

        <Button
          variant="primary"
          size="lg"
          className="w-full mt-2 group"
          type="submit"
        >
          Continue
          <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Button>
      </motion.form>
    </div>
  );
}
