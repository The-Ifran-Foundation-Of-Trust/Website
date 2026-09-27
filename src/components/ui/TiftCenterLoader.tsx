"use client";

import React from "react";
import Image from "next/image";

interface TiftCenterLoaderProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  text?: string;
  fullScreen?: boolean;
}

export function TiftCenterLoader({
  className = "",
  size = "md",
  text,
  fullScreen = false,
}: TiftCenterLoaderProps) {
  const dimensions = {
    sm: { container: "w-12 h-12", logo: 22, ring: "border-2" },
    md: { container: "w-16 h-16", logo: 32, ring: "border-[2.5px]" },
    lg: { container: "w-20 h-20", logo: 42, ring: "border-[3px]" },
  }[size];

  const content = (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div className={`relative ${dimensions.container} flex items-center justify-center`}>
        {/* Subtle concentric track */}
        <div
          className={`absolute inset-0 rounded-full border-emerald-500/15 dark:border-emerald-400/20 ${dimensions.ring}`}
          aria-hidden="true"
        />
        {/* Traveling TIFT-green loading arc (850ms smooth CSS rotation) */}
        <div
          className={`absolute inset-0 rounded-full border-transparent border-t-emerald-500 border-r-emerald-500 animate-spin ${dimensions.ring}`}
          style={{ animationDuration: "850ms" }}
          aria-hidden="true"
        />

        {/* Stable center TIFT Logo */}
        <div
          className="relative z-10 flex items-center justify-center"
          style={{ width: dimensions.logo, height: dimensions.logo }}
        >
          <Image
            src="/tift_logo.png"
            alt="TIFT"
            fill
            sizes={`${dimensions.logo}px`}
            className="object-contain drop-shadow-sm select-none"
            priority
          />
        </div>
      </div>

      {text && (
        <p className="text-xs font-semibold tracking-wide text-slate-600 dark:text-slate-300 animate-pulse">
          {text}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-[#030712]/85 backdrop-blur-md transition-colors duration-200">
        {content}
      </div>
    );
  }

  return content;
}
