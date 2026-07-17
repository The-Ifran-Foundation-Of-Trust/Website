"use client";

import { StudentSidebar } from "@/components/dashboard/StudentSidebar";
import { DecorativeCloud } from "@/components/background/DecorativeCloud";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-[#FAFAFA] overflow-hidden relative selection:bg-emerald-100 selection:text-emerald-900">
      {/* Background abstract decorations */}
      <DecorativeCloud />
      
      <StudentSidebar />
      
      <main className="flex-1 overflow-y-auto relative z-10 p-4 md:p-8 lg:p-12 h-screen custom-scrollbar">
        {children}
      </main>
    </div>
  );
}
