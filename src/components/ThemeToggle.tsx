"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full px-4 py-3 h-12 rounded-2xl bg-gray-100 dark:bg-slate-800 animate-pulse" />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="flex items-center justify-between w-full px-4 py-3 text-sm font-medium rounded-2xl transition-all duration-200 text-gray-500 hover:bg-gray-50/50 dark:hover:bg-slate-800/50 hover:text-gray-900 dark:hover:text-white group"
    >
      <div className="flex items-center">
        {theme === "dark" ? (
          <Moon className="mr-3 h-5 w-5 text-indigo-400 group-hover:text-indigo-500 transition-colors" />
        ) : (
          <Sun className="mr-3 h-5 w-5 text-amber-500 group-hover:text-amber-600 transition-colors" />
        )}
        <span className="font-semibold text-gray-600 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
          Dark Mode
        </span>
      </div>
      <div
        className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors duration-300 ${
          theme === "dark" ? "bg-indigo-500" : "bg-gray-300"
        }`}
      >
        <div
          className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform duration-300 ${
            theme === "dark" ? "translate-x-4" : "translate-x-0"
          }`}
        />
      </div>
    </button>
  );
}
