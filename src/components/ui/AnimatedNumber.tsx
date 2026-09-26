"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedNumberProps {
  value: number | string;
  duration?: number; // Duration in ms: 400-700ms recommended
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

export function AnimatedNumber({
  value,
  duration = 550,
  prefix = "",
  suffix = "",
  decimals = 0,
  className = "",
}: AnimatedNumberProps) {
  // Extract numeric portion safely
  const numericValue =
    typeof value === "number"
      ? value
      : parseFloat(String(value).replace(/[^0-9.-]/g, ""));
  const isNumeric = !isNaN(numericValue);

  const [displayValue, setDisplayValue] = useState<number>(() =>
    isNumeric ? numericValue : 0
  );
  const prevValueRef = useRef<number>(isNumeric ? numericValue : 0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isNumeric) return;

    // Accessibility: Respect user's reduced-motion preference
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setDisplayValue(numericValue);
      prevValueRef.current = numericValue;
      return;
    }

    const startValue = prevValueRef.current;
    const endValue = numericValue;
    if (startValue === endValue) return;

    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic curve: fast start, soft settle
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const current = startValue + (endValue - startValue) * easeProgress;

      setDisplayValue(current);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        setDisplayValue(endValue);
        prevValueRef.current = endValue;
      }
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [numericValue, isNumeric, duration]);

  if (!isNumeric) {
    return <span className={className}>{value}</span>;
  }

  const hasDecimals = numericValue % 1 !== 0;
  const effectiveDecimals = decimals > 0 ? decimals : (hasDecimals ? 1 : 0);

  const formatted =
    effectiveDecimals > 0
      ? displayValue.toFixed(effectiveDecimals)
      : Math.round(displayValue).toString();

  return (
    <span className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
