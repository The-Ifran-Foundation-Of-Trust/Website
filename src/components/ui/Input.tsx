import React from "react";
import { cn } from "@/lib/utils";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    const errorId = id ? `${id}-error` : undefined;

    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={id}
            className="block text-sm font-medium text-gray-600 dark:text-gray-300 ml-1"
          >
            {label}
          </label>
        )}
        <input
          id={id}
          ref={ref}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "flex h-12 w-full rounded-xl border border-gray-200 dark:border-slate-700/80 bg-white dark:bg-[#050505] px-4 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-slate-500 shadow-sm",
            "transition-all duration-200",
            "focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 dark:focus:border-emerald-500 dark:focus:ring-emerald-500/25",
            "hover:border-gray-300 dark:hover:border-slate-600",
            error && "border-red-400 focus:ring-red-500/20 focus:border-red-500 dark:border-red-500",
            className
          )}
          {...props}
        />
        {error && (
          <p id={errorId} className="text-xs text-red-500 ml-1">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
