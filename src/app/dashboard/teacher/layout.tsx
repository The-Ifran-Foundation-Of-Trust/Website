import type { Metadata } from "next";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { DashboardBackground } from "@/components/background/DashboardBackground";

export const metadata: Metadata = { title: 'Teacher Dashboard | TIFT Portal', description: 'Manage class attendance, view student analytics, and track enrollment applications.', };

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-root flex h-screen bg-[#fafafa] overflow-hidden relative">
      <DashboardBackground role="teacher" />
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="h-full w-full max-w-[1400px] mx-auto pt-20 px-6 pb-8 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
