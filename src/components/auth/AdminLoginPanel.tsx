"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api } from "@/lib/api";

interface AdminLoginPanelProps {
  onBack: () => void;
  onLoginSuccess: () => void;
}

export function AdminLoginPanel({ onBack, onLoginSuccess }: AdminLoginPanelProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [shake, setShake] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setShake(false);

    const formData = new FormData(e.currentTarget);
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    try {
      const response = await api.login({
        username,
        password,
        role: "ADMIN",
      });

      if (response.success) {
        onLoginSuccess();
      } else {
        setError(response.message || "Incorrect credentials. Please try again.");
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setIsLoading(false);
      }
    } catch (err) {
      setError("An unexpected error occurred.");
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setIsLoading(false);
    }
  };

  return (
    <div className="relative w-full h-full flex flex-col justify-center px-8 md:px-14">
      {/* Back Button */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-6 left-6"
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="rounded-full hover:bg-gray-100/50 text-gray-500"
          type="button"
          aria-label="Go back to role selection"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mt-14 md:mt-0"
      >
        <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl flex items-center justify-center mb-6 border border-emerald-100 dark:border-emerald-800/40 shadow-sm">
          <ShieldCheck className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 dark:text-white mb-2">
          Administrator
        </h1>
        <p className="text-gray-500 dark:text-slate-400 mb-8 text-sm">
          Enter your admin credentials to access the enterprise dashboard.
        </p>
      </motion.div>

      <motion.form
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div className="space-y-1.5">
          <label htmlFor="admin-username" className="block text-sm font-medium text-gray-700 dark:text-slate-300 ml-1">
            Username
          </label>
          <Input
            id="admin-username"
            name="username"
            placeholder="admin_username"
            autoComplete="username"
            required
            disabled={isLoading}
          />
        </div>

        <motion.div
          className="space-y-1.5"
          animate={shake ? { x: [-10, 10, -10, 10, -5, 5, 0] } : {}}
          transition={{ duration: 0.4 }}
        >
          <label
            htmlFor="admin-password"
            className="block text-sm font-medium text-gray-700 dark:text-slate-300 ml-1"
          >
            Password
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 dark:text-slate-500">
              <Lock className="h-5 w-5" />
            </div>
            <Input
              id="admin-password"
              name="password"
              placeholder="••••••••"
              type="password"
              autoComplete="current-password"
              required
              disabled={isLoading}
              error={error}
              className={`pl-11 ${error ? 'border-red-500 focus-visible:ring-red-500/20' : ''}`}
            />
          </div>
        </motion.div>

        <div className="pt-2">
          <Button
            variant="primary"
            size="lg"
            className="w-full group bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 shadow-emerald-600/25 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <span>Authenticate</span>
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </>
            )}
          </Button>
        </div>
      </motion.form>
    </div>
  );
}
