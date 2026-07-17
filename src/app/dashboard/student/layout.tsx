"use client";

import { StudentSidebar } from "@/components/dashboard/StudentSidebar";
import { DecorativeCloud } from "@/components/dashboard/DecorativeCloud";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-[#FAFAFA] overflow-hidden relative selection:bg-emerald-100 selection:text-emerald-900">
      {/* Background abstract decorations */}
      <DecorativeCloud color="emerald" className="top-[-10%] left-[-5%] opacity-30 animate-pulse-slow" />
      <DecorativeCloud color="blue" className="bottom-[-20%] right-[-10%] opacity-20" />
      <DecorativeCloud color="purple" className="top-[30%] right-[20%] w-[30vw] h-[30vw] opacity-10 blur-[120px]" />
      
      <StudentSidebar />
      
      <main className="flex-1 overflow-y-auto relative z-10 p-4 md:p-8 lg:p-12 h-screen custom-scrollbar">
        {children}
      </main>
    </div>
  );
}
