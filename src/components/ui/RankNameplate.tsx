import React from "react";
import { cn } from "@/lib/utils";

interface RankNameplateProps {
  rank: 1 | 2 | 3;
  name: string;
  attendance?: string | number;
  className?: string;
}

export function RankNameplate({ rank, name, attendance, className }: RankNameplateProps) {
  const themes = {
    1: {
      background: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='100'%3E%3Crect width='200' height='100' fill='%23bae6fd'/%3E%3Ccircle cx='160' cy='30' r='15' fill='%23fde047'/%3E%3Cpath d='M100 100 L150 40 L200 100 Z' fill='%234ade80'/%3E%3Cpath d='M40 100 L100 20 L160 100 Z' fill='%2322c55e'/%3E%3C/svg%3E")`,
      rankColor: "#fcd34d", // Gold
      badgeBg: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
    },
    2: {
      background: `radial-gradient(circle at 80% 40%, rgba(192,132,252,0.8), transparent 60%), radial-gradient(circle at 50% 80%, rgba(147,51,234,0.8), transparent 50%), radial-gradient(circle at 90% 90%, rgba(56,189,248,0.6), transparent 40%), #0f172a`,
      rankColor: "#cbd5e1", // Silver
      badgeBg: "bg-slate-400/20 text-slate-200 border-slate-400/30",
    },
    3: {
      background: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='100'%3E%3Crect width='200' height='100' fill='%23022c22'/%3E%3Cpath d='M120 100 L140 30 L160 100 Z' fill='%2310b981' opacity='0.6'/%3E%3Cpath d='M150 100 L170 10 L190 100 Z' fill='%2334d399' opacity='0.8'/%3E%3Cpath d='M170 100 L185 40 L200 100 Z' fill='%23059669' opacity='0.5'/%3E%3C/svg%3E")`,
      rankColor: "#b45309", // Bronze
      badgeBg: "bg-amber-700/20 text-amber-500 border-amber-700/30",
    }
  };

  const theme = themes[rank];

  return (
    <div className={cn("relative w-72 h-16 rounded-xl overflow-hidden bg-slate-900 text-white flex items-center shadow-lg border border-slate-700/50 transition-transform hover:scale-[1.02]", className)}>
      {/* Background Image (Right side) */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div 
          className="absolute inset-y-0 right-0 w-3/4" 
          style={{ background: theme.background, backgroundSize: "cover", backgroundPosition: "right center" }}
        >
          {/* Fader to blend into solid left */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent" />
        </div>
      </div>
      
      {/* Content */}
      <div className="relative z-10 flex items-center px-4 w-full h-full">
        <div className={cn("flex items-center justify-center w-8 h-8 rounded-full border mr-3 font-black text-sm", theme.badgeBg)}>
          #{rank}
        </div>
        <div className="flex flex-col justify-center">
          <span className="font-bold text-sm tracking-wide drop-shadow-md">{name}</span>
          {attendance && (
            <span className="text-xs text-slate-300 font-medium drop-shadow-md">
              Attendance: {attendance}%
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
