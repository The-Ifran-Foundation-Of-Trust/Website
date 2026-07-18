"use client";

import { StudentSidebar } from "@/components/dashboard/StudentSidebar";
import { DashboardBackground } from "@/components/background/DashboardBackground";
import { MobileSidebar } from "@/components/dashboard/MobileSidebar";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen bg-[#fafafa] overflow-hidden relative">
      <DashboardBackground role="student" />
      <MobileSidebar>
        <StudentSidebar />
      </MobileSidebar>
      <main className="flex-1 overflow-y-auto">
        <div className="h-full w-full max-w-[1400px] mx-auto p-4 pt-20 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
