"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="flex items-center w-full px-4 py-3 text-sm font-medium rounded-2xl transition-all duration-200 text-gray-500 hover:bg-gray-50 hover:text-gray-900 group"
    >
      {theme === "dark" ? (
        <Sun className="mr-3 h-5 w-5 text-gray-400 group-hover:text-amber-500 transition-colors" />
      ) : (
        <Moon className="mr-3 h-5 w-5 text-gray-400 group-hover:text-indigo-500 transition-colors" />
      )}
      <span className="font-semibold text-gray-600 group-hover:text-gray-900 transition-colors">
        {theme === "dark" ? "Light Mode" : "Dark Mode"}
      </span>
    </button>
  );
}
