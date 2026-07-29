import type { Metadata } from "next";
import { AdminSidebar } from "@/components/dashboard/AdminSidebar";
import { DashboardBackground } from "@/components/background/DashboardBackground";

export const metadata: Metadata = {
  title: "Admin Portal | TIFT Management System",
  description: "Administrator dashboard for student directories, teacher management, system announcements, and library metrics.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-root flex h-screen bg-[#F8FAFC] overflow-hidden relative selection:bg-emerald-100 selection:text-emerald-900">
      {/* Subtle Background decor */}
      <DashboardBackground role="admin" />
      
      <AdminSidebar />
      
      <main className="flex-1 overflow-y-auto pt-20 px-6 pb-6 md:pt-8 md:px-8 lg:p-10 h-screen custom-scrollbar">
        {children}
      </main>
    </div>
  );
}
