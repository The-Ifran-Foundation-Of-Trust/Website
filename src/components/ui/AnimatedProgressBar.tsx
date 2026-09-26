"use client";

import { useEffect, useState } from "react";

interface AnimatedProgressBarProps {
  value: number; // 0 to 100
  className?: string;
  barClassName?: string;
}

export function AnimatedProgressBar({
  value,
  className = "h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden",
  barClassName = "h-full bg-emerald-500 rounded-full",
}: AnimatedProgressBarProps) {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    // Check prefers-reduced-motion
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setWidth(Math.min(Math.max(value, 0), 100));
      return;
    }

    // Set width to target backend value
    const timer = setTimeout(() => {
      setWidth(Math.min(Math.max(value, 0), 100));
    }, 50);

    return () => clearTimeout(timer);
  }, [value]);

  return (
    <div className={className} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div
        className={`${barClassName} transition-all duration-500 ease-out`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}
