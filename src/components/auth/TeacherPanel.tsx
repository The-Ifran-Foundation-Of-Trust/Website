"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ArrowLeft, ArrowRight } from "lucide-react";

interface TeacherPanelProps {
  onBack: () => void;
}

export function TeacherPanel({ onBack }: TeacherPanelProps) {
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
          Teacher Portal
        </h1>
        <p className="text-gray-500 mb-8 text-sm">
          Enter your credentials to access your classes.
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
          id="teacher-email"
          label="Email address"
          placeholder="teacher@tift.edu"
          type="email"
          autoComplete="email"
        />

        <div className="space-y-1.5">
          <div className="flex items-center justify-between ml-1">
            <label
              htmlFor="teacher-password"
              className="block text-sm font-medium text-gray-600"
            >
              Password
            </label>
            <button
              type="button"
              className="text-xs text-gray-400 hover:text-primary-600 transition-colors"
            >
              Forgot password?
            </button>
          </div>
          <Input
            id="teacher-password"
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
