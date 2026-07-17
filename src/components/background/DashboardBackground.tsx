"use client";

import { FloatingBlob } from "./FloatingBlob";

interface DashboardBackgroundProps {
  role: "admin" | "teacher" | "student" | "library";
}

export function DashboardBackground({ role }: DashboardBackgroundProps) {
  // Define different color palettes for each role
  const getBlobs = () => {
    switch (role) {
      case "admin":
        return (
          <>
            <FloatingBlob
              className="bg-indigo-300 -top-32 -left-32 w-[600px] h-[600px] opacity-20"
              duration={25}
            />
            <FloatingBlob
              className="bg-slate-400 bottom-0 right-0 w-[500px] h-[500px] opacity-15"
              delay={4}
              duration={30}
            />
            <FloatingBlob
              className="bg-blue-300 top-1/2 left-1/3 w-[400px] h-[400px] opacity-10"
              delay={2}
              duration={20}
            />
          </>
        );
      case "teacher":
        return (
          <>
            <FloatingBlob
              className="bg-purple-300 -top-24 -right-24 w-[550px] h-[550px] opacity-20"
              duration={28}
            />
            <FloatingBlob
              className="bg-pink-300 bottom-10 left-10 w-[600px] h-[600px] opacity-15"
              delay={3}
              duration={22}
            />
            <FloatingBlob
              className="bg-orange-200 top-1/3 right-1/3 w-[400px] h-[400px] opacity-10"
              delay={5}
              duration={26}
            />
          </>
        );
      case "student":
        return (
          <>
            <FloatingBlob
              className="bg-emerald-300 -top-48 -left-48 w-[700px] h-[700px] md:w-[800px] md:h-[800px] opacity-20"
              duration={30}
            />
            <FloatingBlob
              className="bg-cyan-200 bottom-10 right-20 w-[500px] h-[500px] opacity-15"
              delay={2}
              duration={24}
            />
            <FloatingBlob
              className="bg-blue-200 top-1/2 right-1/2 w-[450px] h-[450px] opacity-10"
              delay={4}
              duration={28}
            />
          </>
        );
      case "library":
        return (
          <>
            <FloatingBlob
              className="bg-amber-300 -top-20 right-0 w-[600px] h-[600px] opacity-15"
              duration={26}
            />
            <FloatingBlob
              className="bg-orange-300 bottom-0 left-0 w-[550px] h-[550px] opacity-15"
              delay={3}
              duration={30}
            />
            <FloatingBlob
              className="bg-teal-200 top-1/3 left-1/3 w-[400px] h-[400px] opacity-10"
              delay={6}
              duration={25}
            />
          </>
        );
    }
  };

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden bg-[#FAFAFA]/50 -z-10">
      {/* Light mesh grid overlay */}
      <div 
        className="absolute inset-0 opacity-[0.03] mesh-grid"
        style={{
          backgroundImage: `linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)`,
          backgroundSize: '32px 32px'
        }}
      />
      {getBlobs()}
    </div>
  );
}
