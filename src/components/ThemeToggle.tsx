"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export interface ThemeToggleProps {
  variant?: "full" | "pill";
  className?: string;
}

export function ThemeToggle({ variant = "full", className = "" }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    if (variant === "pill") {
      return (
        <div className={`h-10 w-28 rounded-full bg-white/70 dark:bg-slate-900/70 border border-gray-200/80 dark:border-slate-800 animate-pulse ${className}`} />
      );
    }
    return (
      <div className={`w-full px-4 py-3 h-12 rounded-2xl bg-gray-100 dark:bg-slate-800/60 animate-pulse ${className}`} />
    );
  }

  const isDark = theme === "dark";

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide backdrop-blur-md transition-all duration-200 shadow-sm border ${
          isDark
            ? "bg-[#0b1120]/90 text-slate-200 border-slate-700/80 hover:bg-[#111827] hover:border-emerald-500/50 hover:text-white"
            : "bg-white/90 text-gray-700 border-gray-200/90 hover:bg-white hover:border-emerald-500/50 hover:text-emerald-700"
        } ${className}`}
      >
        {isDark ? (
          <Moon className="h-4 w-4 text-emerald-400" />
        ) : (
          <Sun className="h-4 w-4 text-amber-500" />
        )}
        <span>{isDark ? "Dark" : "Light"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`flex items-center justify-between w-full px-4 py-3 text-sm font-medium rounded-2xl transition-all duration-200 text-gray-600 dark:text-slate-300 hover:bg-emerald-50/70 dark:hover:bg-slate-800/60 hover:text-emerald-800 dark:hover:text-emerald-400 group ${className}`}
    >
      <div className="flex items-center">
        {isDark ? (
          <Moon className="mr-3 h-5 w-5 text-emerald-400 transition-colors" />
        ) : (
          <Sun className="mr-3 h-5 w-5 text-amber-500 transition-colors" />
        )}
        <span className="font-semibold text-gray-700 dark:text-slate-200 group-hover:text-emerald-800 dark:group-hover:text-emerald-400 transition-colors">
          Dark Mode
        </span>
      </div>
      <div
        className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors duration-300 ${
          isDark ? "bg-emerald-600" : "bg-gray-300"
        }`}
      >
        <div
          className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform duration-300 ${
            isDark ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </div>
    </button>
  );
}
