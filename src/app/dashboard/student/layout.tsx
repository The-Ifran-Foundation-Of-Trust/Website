import type { Metadata } from "next";
import { StudentSidebar } from "@/components/dashboard/StudentSidebar";
import { DashboardBackground } from "@/components/background/DashboardBackground";

export const metadata: Metadata = {
  title: "Student Portal | TIFT Management System",
  description: "Student portal for viewing attendance records, monthly calendar trends, profile settings, and study history.",
};

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-root flex h-screen bg-[#FAFAFA] overflow-hidden relative selection:bg-emerald-100 selection:text-emerald-900">
      {/* Background abstract decorations */}
      <DashboardBackground role="student" />
      
      <StudentSidebar />
      
      <main className="flex-1 overflow-y-auto pt-20 px-4 pb-6 md:pt-8 md:px-8 lg:p-12 h-screen custom-scrollbar">
        {children}
      </main>
    </div>
  );
}
