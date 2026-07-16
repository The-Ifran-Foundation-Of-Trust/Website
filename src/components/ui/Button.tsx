import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive";
  size?: "sm" | "md" | "lg" | "icon";
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-medium transition-all duration-250 ease-out rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none active:scale-[0.98]";

  const variants = {
    primary:
      "bg-primary-600 text-white hover:bg-primary-700 hover:shadow-btn-hover hover:scale-[1.02]",
    secondary:
      "bg-primary-50 text-primary-700 hover:bg-primary-100 hover:scale-[1.02]",
    outline:
      "border border-gray-200 bg-white text-gray-700 hover:border-primary-300 hover:bg-primary-50/50 hover:text-primary-700 hover:scale-[1.02]",
    ghost:
      "text-gray-500 hover:text-gray-900 hover:bg-gray-100",
    destructive:
      "bg-red-600 text-white hover:bg-red-700 hover:scale-[1.02]",
  };

  const sizes = {
    sm: "h-9 px-4 text-sm",
    md: "h-11 px-6 text-sm",
    lg: "h-12 px-8 text-base",
    icon: "h-10 w-10",
  };

  return (
    <button
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}
