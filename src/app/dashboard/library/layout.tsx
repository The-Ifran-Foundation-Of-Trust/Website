import type { Metadata } from "next";
import { LibrarySidebar } from "@/components/dashboard/LibrarySidebar";
import { DashboardBackground } from "@/components/background/DashboardBackground";

export const metadata: Metadata = {
  title: "Library Staff Portal | TIFT Management System",
  description: "Library staff portal for active visit monitoring, student check-in/check-out tracking, and study leaderboard.",
};

export default function LibraryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="dashboard-root flex h-screen bg-[#F8FAFC] overflow-hidden relative selection:bg-blue-100 selection:text-blue-900">
      <DashboardBackground role="library" />
      
      <LibrarySidebar />
      
      <main className="flex-1 overflow-y-auto pt-20 px-6 pb-6 md:pt-8 md:px-8 lg:p-10 h-screen custom-scrollbar">
        {children}
      </main>
    </div>
  );
}
